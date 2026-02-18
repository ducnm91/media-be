import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { User, UserStatus } from '../users/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RolesService } from '../roles/roles.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly rolesService: RolesService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email đã được sử dụng');
    }
    const userCount = await this.userRepository.count();
    const isFirstUser = userCount === 0;
    const roleName = isFirstUser ? 'admin' : 'user';
    const role = await this.rolesService.findByName(roleName);
    if (!role) {
      throw new InternalServerErrorException(
        `Vui lòng chạy seed hoặc khởi động lại app để tạo role "${roleName}"`,
      );
    }
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      email: dto.email,
      password: hashedPassword,
      roleId: role.id,
    });
    const saved = await this.userRepository.save(user);
    const withRole = await this.validateUserById(saved.id);
    return this.loginPayload(withRole!);
  }

  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Tài khoản đã bị vô hiệu hóa');
    }
    const withRole = await this.validateUserById(user.id);
    return this.loginPayload(withRole!);
  }

  async validateUserById(userId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'role.permissions'],
    });
  }

  /** Cấp token cho khách (không đăng nhập). Dùng để xem phim / rate limit / analytics mà không cần tài khoản. */
  issueGuestToken(): { access_token: string; expires_in: number } {
    const guestSessionId = randomUUID();
    const expiresIn = 7 * 24 * 60 * 60; // 7 ngày (giây)
    const token = this.jwtService.sign({ sub: guestSessionId, guest: true }, { expiresIn });
    return { access_token: token, expires_in: expiresIn };
  }

  /** Token phát phim ngắn hạn (5 phút), bind với movieId + session. Chống share link: share token hết hạn nhanh. */
  issuePlaybackToken(
    movieId: string,
    sessionId: string,
  ): { playback_token: string; expires_in: number } {
    const expiresIn = 5 * 60; // 5 phút
    const token = this.jwtService.sign(
      { purpose: 'playback', movieId, sub: sessionId },
      { expiresIn },
    );
    return { playback_token: token, expires_in: expiresIn };
  }

  private loginPayload(user: User) {
    const payload = { sub: user.id, email: user.email };
    const role = user.role as { id: string; name: string } | undefined;
    const permissionCodes =
      role && (user.role as { permissions?: { code: string }[] }).permissions
        ? (user.role as { permissions: { code: string }[] }).permissions.map((p) => p.code)
        : [];
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        roleId: user.roleId,
        roleName: role?.name ?? null,
        permissionCodes,
      },
    };
  }
}
