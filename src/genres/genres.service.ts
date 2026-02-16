import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from './genre.entity';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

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
export class GenresService {
  constructor(
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
  ) {}

  async create(dto: CreateGenreDto): Promise<Genre> {
    const slug = dto.slug?.trim() || toSlug(dto.name);
    const existingName = await this.genreRepository.findOne({ where: { name: dto.name.trim() } });
    if (existingName) throw new ConflictException('Tên thể loại đã tồn tại');
    const existingSlug = await this.genreRepository.findOne({ where: { slug } });
    if (existingSlug) throw new ConflictException('Slug đã tồn tại');

    const genre = this.genreRepository.create({
      name: dto.name.trim(),
      slug,
      description: dto.description?.trim() ?? null,
    });
    return this.genreRepository.save(genre);
  }

  async findAll(): Promise<Genre[]> {
    return this.genreRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Genre> {
    const genre = await this.genreRepository.findOne({ where: { id } });
    if (!genre) throw new NotFoundException('Thể loại không tồn tại');
    return genre;
  }

  async update(id: string, dto: UpdateGenreDto): Promise<Genre> {
    const genre = await this.findOne(id);
    if (dto.name !== undefined) {
      const existing = await this.genreRepository.findOne({ where: { name: dto.name.trim() } });
      if (existing && existing.id !== id) throw new ConflictException('Tên thể loại đã tồn tại');
      genre.name = dto.name.trim();
    }
    if (dto.slug !== undefined) {
      const newSlug = dto.slug.trim() || toSlug(genre.name);
      const existingSlug = await this.genreRepository.findOne({ where: { slug: newSlug } });
      if (existingSlug && existingSlug.id !== id) throw new ConflictException('Slug đã tồn tại');
      genre.slug = newSlug;
    }
    if (dto.description !== undefined) genre.description = dto.description.trim() || null;
    return this.genreRepository.save(genre);
  }

  async remove(id: string): Promise<void> {
    const genre = await this.findOne(id);
    await this.genreRepository.remove(genre);
  }
}
