import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { PermissionsService } from '../permissions/permissions.service';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly permissionsService: PermissionsService,
  ) {}

  async create(dto: CreateRoleDto): Promise<Role> {
    const existing = await this.roleRepository.findOne({ where: { name: dto.name.trim() } });
    if (existing) throw new ConflictException('Tên role đã tồn tại');
    const role = this.roleRepository.create({
      name: dto.name.trim(),
      description: dto.description?.trim() ?? null,
    });
    const saved = await this.roleRepository.save(role);
    if (dto.permissionIds?.length) {
      saved.permissions = await this.permissionsService.findByIds(dto.permissionIds);
      await this.roleRepository.save(saved);
    }
    return this.findOne(saved.id);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: ['permissions'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });
    if (!role) throw new NotFoundException('Role không tồn tại');
    return role;
  }

  async findByName(name: string): Promise<Role | null> {
    return this.roleRepository.findOne({
      where: { name },
      relations: ['permissions'],
    });
  }

  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    if (dto.name !== undefined) {
      const existing = await this.roleRepository.findOne({ where: { name: dto.name.trim() } });
      if (existing && existing.id !== id) throw new ConflictException('Tên role đã tồn tại');
      role.name = dto.name.trim();
    }
    if (dto.description !== undefined) role.description = dto.description?.trim() ?? null;
    await this.roleRepository.save(role);
    return this.findOne(id);
  }

  async setPermissions(roleId: string, permissionIds: string[]): Promise<Role> {
    const role = await this.findOne(roleId);
    role.permissions = await this.permissionsService.findByIds(permissionIds);
    await this.roleRepository.save(role);
    return this.findOne(roleId);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
  }
}
