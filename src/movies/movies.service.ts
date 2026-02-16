import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './movie.entity';
import { Genre } from '../genres/genre.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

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
      genreId: dto.genreId,
    });
    return this.movieRepository.save(movie);
  }

  async findAll(
    genreId?: string,
    q?: string,
    page = 1,
    limit = 10,
  ): Promise<{ items: Movie[]; total: number; page: number; limit: number; totalPages: number }> {
    const qb = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.genre', 'genre')
      .orderBy('movie.createdAt', 'DESC');
    if (genreId) {
      qb.andWhere('movie.genreId = :genreId', { genreId });
    }
    if (q?.trim()) {
      const term = `%${q.trim()}%`;
      qb.andWhere('(movie.title ILIKE :term OR movie.description ILIKE :term)', { term });
    }
    const safeLimit = Math.min(Math.max(1, limit), 50);
    const safePage = Math.max(1, page);
    qb.take(safeLimit).skip((safePage - 1) * safeLimit);
    const [items, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / safeLimit) || 1;
    return { items, total, page: safePage, limit: safeLimit, totalPages };
  }

  async findOne(id: string): Promise<Movie> {
    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: ['genre'],
    });
    if (!movie) throw new NotFoundException('Phim không tồn tại');
    return movie;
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
    return this.movieRepository.save(movie);
  }

  async remove(id: string): Promise<void> {
    const movie = await this.findOne(id);
    await this.movieRepository.remove(movie);
  }
}
