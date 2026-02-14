import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../user.entity';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'new@example.com', description: 'Email mới (tùy chọn)' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    example: 'newpass123',
    minLength: 6,
    description: 'Mật khẩu mới, tối thiểu 6 ký tự (tùy chọn)',
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Mật khẩu tối thiểu 6 ký tự' })
  password?: string;

  @ApiPropertyOptional({ enum: UserRole, description: 'Role: user | admin (tùy chọn)' })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Role phải là user hoặc admin' })
  role?: UserRole;
}
