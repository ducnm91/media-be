import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie, MovieStatus } from './movie.entity';
import { Genre } from '../genres/genre.entity';
import { Actor } from '../actors/actor.entity';
import { Tag } from '../tags/tag.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

export type MovieSortBy = 'createdAt' | 'viewCount' | 'rating';
export type MovieOrder = 'asc' | 'desc';

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
    @InjectRepository(Actor)
    private readonly actorRepository: Repository<Actor>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  async create(dto: CreateMovieDto): Promise<Movie> {
    const genre = await this.genreRepository.findOne({ where: { id: dto.genreId } });
    if (!genre) throw new NotFoundException('Thể loại không tồn tại');

    const slug = dto.slug?.trim() || toSlug(dto.title);
    const existingSlug = await this.movieRepository.findOne({ where: { slug } });
    if (existingSlug) throw new ConflictException('Slug phim đã tồn tại');

    const movie = this.movieRepository.create({
      title: dto.title.trim(),
      slug,
      description: dto.description?.trim() ?? null,
      posterUrl: dto.posterUrl?.trim() ?? null,
      trailerUrl: dto.trailerUrl?.trim() ?? null,
      hlsManifestKey: dto.hlsManifestKey?.trim() ?? null,
      releaseYear: dto.releaseYear ?? null,
      durationMinutes: dto.durationMinutes ?? null,
      viewCount: dto.viewCount ?? 0,
      genreId: dto.genreId,
    });
    if (dto.actorIds?.length) {
      const actors = await this.actorRepository.findByIds(dto.actorIds);
      movie.actors = actors;
    }
    if (dto.tagIds?.length) {
      const tags = await this.tagRepository.findByIds(dto.tagIds);
      movie.tags = tags;
    }
    return this.movieRepository.save(movie);
  }

  async findAll(
    genreId?: string,
    q?: string,
    page = 1,
    limit = 10,
    sortBy: MovieSortBy = 'createdAt',
    order: MovieOrder = 'desc',
    minRating?: number,
    minViewCount?: number,
    maxViewCount?: number,
    actorId?: string,
    tagId?: string,
    includeInactive = false,
  ): Promise<{ items: Movie[]; total: number; page: number; limit: number; totalPages: number }> {
    const safeLimit = Math.min(Math.max(1, limit), 50);
    const safePage = Math.max(1, page);
    const orderDirection = order.toUpperCase() as 'ASC' | 'DESC';

    const qb = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.genre', 'genre')
      .leftJoinAndSelect('movie.actors', 'actors')
      .leftJoinAndSelect('movie.tags', 'tags')
      .distinct(true);

    if (!includeInactive) {
      qb.andWhere('movie.status = :activeStatus', { activeStatus: MovieStatus.ACTIVE });
    }

    const needRatingJoin =
      sortBy === 'rating' || (minRating != null && minRating >= 1 && minRating <= 5);
    if (needRatingJoin) {
      qb.leftJoin(
        '(SELECT "movieId", AVG(score)::float as avg_rating FROM ratings GROUP BY "movieId")',
        'rating_agg',
        'rating_agg."movieId" = movie.id',
      );
    }

    if (genreId) {
      qb.andWhere('movie.genreId = :genreId', { genreId });
    }
    if (q?.trim()) {
      const term = `%${q.trim()}%`;
      qb.andWhere('(movie.title ILIKE :term OR movie.description ILIKE :term)', { term });
    }
    if (minRating != null && minRating >= 1 && minRating <= 5) {
      qb.andWhere('rating_agg.avg_rating >= :minRating', { minRating });
    }
    if (minViewCount != null && minViewCount >= 0) {
      qb.andWhere('movie.viewCount >= :minViewCount', { minViewCount });
    }
    if (maxViewCount != null && maxViewCount >= 0) {
      qb.andWhere('movie.viewCount <= :maxViewCount', { maxViewCount });
    }
    if (actorId) {
      qb.andWhere('actors.id = :actorId', { actorId });
    }
    if (tagId) {
      qb.andWhere('tags.id = :tagId', { tagId });
    }

    if (sortBy === 'viewCount') {
      qb.orderBy('movie.viewCount', orderDirection).addOrderBy('movie.id', 'ASC');
    } else if (sortBy === 'rating') {
      qb.orderBy('rating_agg.avg_rating', orderDirection)
        .addOrderBy('movie.viewCount', orderDirection)
        .addOrderBy('movie.id', 'ASC');
    } else {
      qb.orderBy('movie.createdAt', orderDirection).addOrderBy('movie.id', 'ASC');
    }

    qb.take(safeLimit).skip((safePage - 1) * safeLimit);
    const [items, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / safeLimit) || 1;
    return { items, total, page: safePage, limit: safeLimit, totalPages };
  }

  async findOne(id: string): Promise<Movie> {
    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: ['genre', 'actors', 'tags'],
    });
    if (!movie) throw new NotFoundException('Phim không tồn tại');
    return movie;
  }

  async incrementViewCount(id: string): Promise<{ viewCount: number }> {
    const movie = await this.findOne(id);
    movie.viewCount = (movie.viewCount ?? 0) + 1;
    await this.movieRepository.save(movie);
    return { viewCount: movie.viewCount };
  }

  async update(id: string, dto: UpdateMovieDto): Promise<Movie> {
    const movie = await this.findOne(id);
    if (dto.genreId !== undefined) {
      const genre = await this.genreRepository.findOne({ where: { id: dto.genreId } });
      if (!genre) throw new NotFoundException('Thể loại không tồn tại');
      movie.genreId = dto.genreId;
    }
    if (dto.title !== undefined) movie.title = dto.title.trim();
    if (dto.slug !== undefined) {
      const newSlug = dto.slug.trim() || toSlug(movie.title);
      const existingSlug = await this.movieRepository.findOne({ where: { slug: newSlug } });
      if (existingSlug && existingSlug.id !== id)
        throw new ConflictException('Slug phim đã tồn tại');
      movie.slug = newSlug;
    }
    if (dto.description !== undefined) movie.description = dto.description.trim() || null;
    if (dto.posterUrl !== undefined) movie.posterUrl = dto.posterUrl.trim() || null;
    if (dto.trailerUrl !== undefined) movie.trailerUrl = dto.trailerUrl.trim() || null;
    if (dto.hlsManifestKey !== undefined) movie.hlsManifestKey = dto.hlsManifestKey?.trim() ?? null;
    if (dto.releaseYear !== undefined) movie.releaseYear = dto.releaseYear ?? null;
    if (dto.durationMinutes !== undefined) movie.durationMinutes = dto.durationMinutes ?? null;
    if (dto.viewCount !== undefined) movie.viewCount = Math.max(0, dto.viewCount);
    if (dto.actorIds !== undefined) {
      if (!dto.actorIds.length) {
        movie.actors = [];
      } else {
        movie.actors = await this.actorRepository.findByIds(dto.actorIds);
      }
    }
    if (dto.tagIds !== undefined) {
      if (!dto.tagIds.length) {
        movie.tags = [];
      } else {
        movie.tags = await this.tagRepository.findByIds(dto.tagIds);
      }
    }
    return this.movieRepository.save(movie);
  }

  async remove(id: string): Promise<void> {
    const movie = await this.findOne(id);
    movie.status = MovieStatus.INACTIVE;
    await this.movieRepository.save(movie);
  }
}
