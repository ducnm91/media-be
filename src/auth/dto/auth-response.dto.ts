import { ApiProperty } from '@nestjs/swagger';

/** Response của login và register */
export class AuthResponseDto {
  @ApiProperty({ description: 'JWT token, gửi trong header Authorization: Bearer <access_token>' })
  access_token: string;

  @ApiProperty({
    description: 'Thông tin user (có roleId, roleName, permissionCodes)',
    example: {
      id: 'uuid',
      email: 'user@example.com',
      roleId: 'uuid',
      roleName: 'user',
      permissionCodes: ['movies:read'],
    },
  })
  user: {
    id: string;
    email: string;
    roleId: string;
    roleName: string | null;
    permissionCodes: string[];
  };
}

export class UserMeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ description: 'ID role' })
  roleId: string;

  @ApiProperty({ description: 'Tên role', example: 'user' })
  roleName: string | null;

  @ApiProperty({ description: 'Danh sách mã permission', type: [String] })
  permissionCodes: string[];
}
