import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, MinLength, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Phim hay!', description: 'Nội dung bình luận', required: true })
  @IsString()
  @MinLength(1, { message: 'Nội dung không được để trống' })
  @MaxLength(2000)
  content: string;

  @ApiPropertyOptional({ description: 'ID comment cha (để reply)' })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
