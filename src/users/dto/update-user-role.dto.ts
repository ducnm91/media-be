import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class UpdateUserRoleDto {
  @ApiProperty({ description: 'ID role mới (UUID)', example: 'uuid-role-id' })
  @IsUUID('4', { message: 'roleId phải là UUID hợp lệ' })
  roleId: string;
}
