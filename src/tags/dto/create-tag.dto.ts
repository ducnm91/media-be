import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTagDto {
  @ApiProperty({ example: 'Hài hước', description: 'Tên tag', required: true })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional({ example: 'hai-huoc', description: 'Slug cho URL (tùy chọn)' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  slug?: string;

  @ApiPropertyOptional({ description: 'Mô tả ngắn về tag' })
  @IsOptional()
  @IsString()
  description?: string;
}
