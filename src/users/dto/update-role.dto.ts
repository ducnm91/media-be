import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserRole } from '../user.entity';

export class UpdateRoleDto {
  @ApiProperty({
    enum: UserRole,
    example: UserRole.ADMIN,
    description: 'Role: user | admin',
    required: true,
  })
  @IsEnum(UserRole, { message: 'Role phải là user hoặc admin' })
  role: UserRole;
}
