import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';

export class RateMovieDto {
  @ApiProperty({
    example: 5,
    minimum: 1,
    maximum: 5,
    description: 'Điểm từ 1 đến 5',
    required: true,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  score: number;
}
