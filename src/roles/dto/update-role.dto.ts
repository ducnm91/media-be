import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsUUID, MaxLength } from 'class-validator';

export class UpdateRoleDto {
  @ApiPropertyOptional({ example: 'editor', description: 'Tên/mã role (unique)' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  name?: string;

  @ApiPropertyOptional({ description: 'Mô tả role' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}

export class SetRolePermissionsDto {
  @ApiProperty({ description: 'Danh sách permission ID', type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds: string[];
}
