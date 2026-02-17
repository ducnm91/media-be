import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actor } from './actor.entity';
import { CreateActorDto } from './dto/create-actor.dto';
import { UpdateActorDto } from './dto/update-actor.dto';

@Injectable()
export class ActorsService {
  constructor(
    @InjectRepository(Actor)
    private readonly actorRepository: Repository<Actor>,
  ) {}

  async create(dto: CreateActorDto): Promise<Actor> {
    const actor = this.actorRepository.create({
      name: dto.name.trim(),
      slug: dto.slug?.trim() || null,
      bio: dto.bio?.trim() ?? null,
      avatarUrl: dto.avatarUrl?.trim() ?? null,
    });
    return this.actorRepository.save(actor);
  }

  async findAll(): Promise<Actor[]> {
    return this.actorRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Actor> {
    const actor = await this.actorRepository.findOne({
      where: { id },
      relations: ['movies'],
    });
    if (!actor) throw new NotFoundException('Diễn viên không tồn tại');
    return actor;
  }

  async update(id: string, dto: UpdateActorDto): Promise<Actor> {
    const actor = await this.actorRepository.findOne({ where: { id } });
    if (!actor) throw new NotFoundException('Diễn viên không tồn tại');
    if (dto.name !== undefined) actor.name = dto.name.trim();
    if (dto.slug !== undefined) actor.slug = dto.slug?.trim() || null;
    if (dto.bio !== undefined) actor.bio = dto.bio?.trim() || null;
    if (dto.avatarUrl !== undefined) actor.avatarUrl = dto.avatarUrl?.trim() || null;
    return this.actorRepository.save(actor);
  }

  async remove(id: string): Promise<void> {
    const actor = await this.actorRepository.findOne({ where: { id } });
    if (!actor) throw new NotFoundException('Diễn viên không tồn tại');
    await this.actorRepository.remove(actor);
  }
}
