import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Permission } from './permission.entity';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async findAll(): Promise<Permission[]> {
    return this.permissionRepository.find({
      order: { code: 'ASC' },
    });
  }

  async findById(id: string): Promise<Permission> {
    const p = await this.permissionRepository.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Permission không tồn tại');
    return p;
  }

  async findByCode(code: string): Promise<Permission | null> {
    return this.permissionRepository.findOne({ where: { code } });
  }

  async findByIds(ids: string[]): Promise<Permission[]> {
    if (!ids?.length) return [];
    return this.permissionRepository.find({ where: { id: In(ids) } });
  }

  /** Tạo permission (dùng trong seed hoặc admin). */
  async create(data: { code: string; name?: string; description?: string }): Promise<Permission> {
    const perm = this.permissionRepository.create({
      code: data.code,
      name: data.name ?? data.code,
      description: data.description ?? null,
    });
    return this.permissionRepository.save(perm);
  }
}
