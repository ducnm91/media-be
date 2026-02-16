import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';
import { RatingsService } from './ratings.service';
import { RateMovieDto } from './dto/rate-movie.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('ratings')
@Controller('movies')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post(':id/rate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Chấm điểm phim 1–5 (cần đăng nhập)' })
  @ApiOkResponse({ description: 'Đã lưu đánh giá' })
  rate(@Param('id') movieId: string, @Body() dto: RateMovieDto, @CurrentUser() user: User) {
    return this.ratingsService.rate(movieId, user.id, dto.score);
  }

  @Get(':id/rating-summary')
  @ApiOperation({ summary: 'Tổng hợp đánh giá phim (average, count)' })
  @ApiOkResponse({ description: 'average (1–5), count' })
  getSummary(@Param('id') movieId: string) {
    return this.ratingsService.getSummary(movieId);
  }
}
