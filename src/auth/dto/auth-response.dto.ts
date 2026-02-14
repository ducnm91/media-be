import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../users/user.entity';

/** Response của login và register */
export class AuthResponseDto {
  @ApiProperty({ description: 'JWT token, gửi trong header Authorization: Bearer <access_token>' })
  access_token: string;

  @ApiProperty({
    description: 'Thông tin user',
    example: { id: 'uuid', email: 'user@example.com', role: 'user' },
  })
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export class UserMeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;
}
