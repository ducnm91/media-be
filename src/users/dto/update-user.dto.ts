import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { UserStatus } from '../user.entity';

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

  @ApiPropertyOptional({ description: 'ID role (UUID)', example: 'uuid-role-id' })
  @IsOptional()
  @IsUUID('4', { message: 'roleId phải là UUID hợp lệ' })
  roleId?: string;

  @ApiPropertyOptional({
    enum: UserStatus,
    description: 'Trạng thái: active | inactive (tùy chọn)',
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}
