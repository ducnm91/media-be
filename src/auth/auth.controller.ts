import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto, UserMeResponseDto } from './dto/auth-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { RequirePermissions } from './decorators/require-permissions.decorator';
import { User } from '../users/user.entity';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Đăng ký',
    description:
      'Tạo tài khoản mới. Body: email, password. Trả về user + access_token. Dùng token trong header Authorization cho các API cần đăng nhập.',
  })
  @ApiCreatedResponse({ description: 'Đăng ký thành công', type: AuthResponseDto })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Đăng nhập',
    description:
      'Đăng nhập bằng email và password. Trả về user + access_token. Gửi header "Authorization: Bearer <access_token>" cho các route cần auth. Ví dụ body: { "email": "user@example.com", "password": "password123" }.',
  })
  @ApiOkResponse({ description: 'Đăng nhập thành công', type: AuthResponseDto })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Thông tin user hiện tại',
    description:
      'Cần gửi header Authorization: Bearer <token>. Trả về id, email, role của user đang đăng nhập.',
  })
  @ApiOkResponse({ description: 'Thông tin user', type: UserMeResponseDto })
  me(@CurrentUser() user: User & { role?: { name: string }; permissionCodes?: string[] }) {
    const role = user.role as { name: string } | undefined;
    return {
      id: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: role?.name ?? null,
      permissionCodes: user.permissionCodes ?? [],
    };
  }

  @Get('admin-only')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('users:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ví dụ route yêu cầu quyền users:read' })
  adminOnly(@CurrentUser() user: User) {
    return { message: 'Chỉ admin mới thấy được.', user: user.email };
  }
}
