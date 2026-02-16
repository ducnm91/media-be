import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({ example: 'Đã sửa nội dung.', description: 'Nội dung mới', required: true })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content: string;
}
