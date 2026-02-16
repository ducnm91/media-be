import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class SaveProgressDto {
  @ApiProperty({
    example: 300,
    description: 'Số giây đã xem (ví dụ: 300 = 5 phút)',
    minimum: 0,
    required: true,
  })
  @IsInt()
  @Min(0)
  progressSeconds: number;
}
