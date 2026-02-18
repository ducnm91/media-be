import { ApiProperty } from '@nestjs/swagger';
import { UserStatus } from '../user.entity';

/** User trả về từ API (không có password) */
export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ description: 'ID role' })
  roleId: string;

  @ApiProperty({ description: 'Tên role', example: 'user', nullable: true })
  roleName: string | null;

  @ApiProperty({ enum: UserStatus, description: 'active | inactive' })
  status: UserStatus;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
