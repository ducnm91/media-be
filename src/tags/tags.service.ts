import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './tag.entity';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  async create(dto: CreateTagDto): Promise<Tag> {
    const existing = await this.tagRepository.findOne({ where: { name: dto.name.trim() } });
    if (existing) {
      throw new ConflictException('Tag đã tồn tại');
    }
    const tag = this.tagRepository.create({
      name: dto.name.trim(),
      slug: dto.slug?.trim() || null,
      description: dto.description?.trim() ?? null,
    });
    return this.tagRepository.save(tag);
  }

  async findAll(): Promise<Tag[]> {
    return this.tagRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Tag> {
    const tag = await this.tagRepository.findOne({
      where: { id },
      relations: ['movies'],
    });
    if (!tag) throw new NotFoundException('Tag không tồn tại');
    return tag;
  }

  async update(id: string, dto: UpdateTagDto): Promise<Tag> {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Tag không tồn tại');
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (name !== tag.name) {
        const existing = await this.tagRepository.findOne({ where: { name } });
        if (existing && existing.id !== id) {
          throw new ConflictException('Tên tag đã tồn tại');
        }
      }
      tag.name = name;
    }
    if (dto.slug !== undefined) tag.slug = dto.slug?.trim() || null;
    if (dto.description !== undefined) tag.description = dto.description?.trim() ?? null;
    return this.tagRepository.save(tag);
  }

  async remove(id: string): Promise<void> {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Tag không tồn tại');
    await this.tagRepository.remove(tag);
  }
}
