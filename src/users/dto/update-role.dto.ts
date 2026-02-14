import { IsEnum } from 'class-validator';
import { UserRole } from '../user.entity';

export class UpdateRoleDto {
  @IsEnum(UserRole, { message: 'Role phải là user hoặc admin' })
  role: UserRole;
}
