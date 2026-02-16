import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { WatchHistoryService } from './watch-history.service';
import { SaveProgressDto } from './dto/save-progress.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('watch-history')
@Controller()
export class WatchHistoryController {
  constructor(private readonly watchHistoryService: WatchHistoryService) {}

  @Get('watch-history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lịch sử xem của tôi (cần đăng nhập)' })
  @ApiOkResponse({ description: 'Danh sách phim đã xem + tiến độ' })
  getMyHistory(@CurrentUser() user: User) {
    return this.watchHistoryService.getMyHistory(user.id);
  }

  @Get('movies/:id/watch-progress')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tiến độ xem phim của tôi' })
  @ApiOkResponse({ description: 'progressSeconds hoặc null nếu chưa xem' })
  getProgress(@Param('id') movieId: string, @CurrentUser() user: User) {
    return this.watchHistoryService.getProgress(movieId, user.id);
  }

  @Post('movies/:id/watch-progress')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lưu tiến độ xem (số giây đã xem)' })
  @ApiCreatedResponse({ description: 'Đã lưu tiến độ' })
  saveProgress(
    @Param('id') movieId: string,
    @Body() dto: SaveProgressDto,
    @CurrentUser() user: User,
  ) {
    return this.watchHistoryService.saveProgress(movieId, user.id, dto.progressSeconds);
  }
}
