import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole, UserStatus } from './user.entity';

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
    role?: UserRole,
    status?: UserStatus,
  ): Promise<UsersFindAllResult> {
    const safeLimit = Math.min(Math.max(1, limit), 50);
    const safePage = Math.max(1, page);
    const qb = this.userRepository.createQueryBuilder('user').orderBy('user.createdAt', 'DESC');
    if (role) {
      qb.andWhere('user.role = :role', { role });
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
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User không tồn tại');
    }
    return user;
  }

  async updateRole(id: string, role: UserRole): Promise<User> {
    const user = await this.findByIdOrThrow(id);
    user.role = role;
    return this.userRepository.save(user);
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

    if (dto.role !== undefined) {
      user.role = dto.role;
    }

    if (dto.status !== undefined) {
      user.status = dto.status;
    }

    return this.userRepository.save(user);
  }
}
