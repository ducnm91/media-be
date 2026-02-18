import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserStatus } from './user.entity';

export type UsersFindAllResult = {
  items: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(
    page = 1,
    limit = 10,
    roleId?: string,
    status?: UserStatus,
  ): Promise<UsersFindAllResult> {
    const safeLimit = Math.min(Math.max(1, limit), 50);
    const safePage = Math.max(1, page);
    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .orderBy('user.createdAt', 'DESC');
    if (roleId) {
      qb.andWhere('user.roleId = :roleId', { roleId });
    }
    if (status) {
      qb.andWhere('user.status = :status', { status });
    }
    const [items, total] = await qb
      .take(safeLimit)
      .skip((safePage - 1) * safeLimit)
      .getManyAndCount();
    const totalPages = Math.ceil(total / safeLimit) || 1;
    return { items, total, page: safePage, limit: safeLimit, totalPages };
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async findByIdOrThrow(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['role'],
    });
    if (!user) {
      throw new NotFoundException('User không tồn tại');
    }
    return user;
  }

  async updateRoleId(id: string, roleId: string): Promise<User> {
    const user = await this.findByIdOrThrow(id);
    user.roleId = roleId;
    await this.userRepository.save(user);
    return this.findByIdOrThrow(id);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findByIdOrThrow(id);

    if (dto.email !== undefined && dto.email !== user.email) {
      const existing = await this.userRepository.findOne({
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException('Email đã được sử dụng');
      }
      user.email = dto.email;
    }

    if (dto.password !== undefined) {
      user.password = await bcrypt.hash(dto.password, 10);
    }

    if (dto.roleId !== undefined) {
      user.roleId = dto.roleId;
    }

    if (dto.status !== undefined) {
      user.status = dto.status;
    }

    return this.userRepository.save(user);
  }
}
