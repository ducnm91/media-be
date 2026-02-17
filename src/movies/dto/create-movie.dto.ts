import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsOptional,
  IsInt,
  Min,
  Max,
  MinLength,
  MaxLength,
  IsArray,
} from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ example: 'Avengers: Endgame', description: 'Tên phim', required: true })
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  title: string;

  @ApiPropertyOptional({ example: 'avengers-endgame', description: 'Slug cho URL' })
  @IsOptional()
  @IsString()
  @MaxLength(320)
  slug?: string;

  @ApiPropertyOptional({ description: 'Mô tả phim' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/poster.jpg', description: 'URL poster' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  posterUrl?: string;

  @ApiPropertyOptional({ example: 'https://youtube.com/...', description: 'URL trailer' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  trailerUrl?: string;

  @ApiPropertyOptional({
    example: 'movies/abc-uuid/master.m3u8',
    description: 'Đường dẫn file HLS manifest trên R2 (cho stream)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  hlsManifestKey?: string;

  @ApiPropertyOptional({ example: 2019, description: 'Năm phát hành' })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(2100)
  releaseYear?: number;

  @ApiPropertyOptional({ example: 181, description: 'Thời lượng (phút)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(9999)
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 1000, description: 'Số lượt xem (seed/admin)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  viewCount?: number;

  @ApiPropertyOptional({
    description: 'Danh sách ID diễn viên tham gia phim',
    type: [String],
    example: ['uuid-actor-1', 'uuid-actor-2'],
  })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  actorIds?: string[];

  @ApiPropertyOptional({
    description: 'Danh sách ID tag gắn với phim',
    type: [String],
    example: ['uuid-tag-1', 'uuid-tag-2'],
  })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  tagIds?: string[];

  @ApiProperty({ description: 'ID thể loại', required: true })
  @IsUUID()
  genreId: string;
}
