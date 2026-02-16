import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, MinLength } from 'class-validator';

export class CreateGenreDto {
  @ApiProperty({ example: 'Hành động', description: 'Tên thể loại', required: true })
  @IsString()
  @MinLength(1, { message: 'Tên thể loại không được để trống' })
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    example: 'hanh-dong',
    description: 'Slug cho URL (để trống sẽ tự tạo từ name)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @ApiPropertyOptional({ description: 'Mô tả thể loại' })
  @IsOptional()
  @IsString()
  description?: string;
}
