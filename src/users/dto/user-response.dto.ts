import { ApiProperty } from '@nestjs/swagger';
import { UserRole, UserStatus } from '../user.entity';

/** User trả về từ API (không có password) */
export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiProperty({ enum: UserStatus, description: 'active | inactive' })
  status: UserStatus;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
