import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateActorDto {
  @ApiProperty({ example: 'Robert Downey Jr.', description: 'Tên diễn viên', required: true })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ example: 'robert-downey-jr', description: 'Slug cho URL (tùy chọn)' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  slug?: string;

  @ApiPropertyOptional({ description: 'Tiểu sử / mô tả ngắn về diễn viên' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/actors/robert-downey-jr.jpg',
    description: 'URL ảnh avatar diễn viên',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;
}
