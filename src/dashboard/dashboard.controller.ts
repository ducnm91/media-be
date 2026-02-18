import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { DashboardService, DashboardStatsDto } from './dashboard.service';
import { CommentsService } from '../comments/comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/user.entity';

@ApiTags('dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly commentsService: CommentsService,
  ) {}

  @Get('stats')
  @ApiOperation({
    summary: 'Thống kê tổng quan (chỉ admin)',
    description:
      'Trả về: totalMovies, totalUsers, totalViews (tổng lượt xem), newUsersLast7Days, topMovies (10 phim xem nhiều nhất). Dùng cho trang dashboard Vue.',
  })
  @ApiOkResponse({
    description: 'Số liệu tổng quan + top phim',
  })
  getStats(): Promise<DashboardStatsDto> {
    return this.dashboardService.getStats();
  }

  @Get('comments')
  @ApiOperation({
    summary: 'Danh sách bình luận toàn hệ thống (chỉ admin)',
    description:
      'Phân trang, tùy chọn lọc theo movieId. Trả về comment gốc kèm user và movie (id, title). Dùng để quản lý/kiểm duyệt bình luận.',
  })
  @ApiQuery({ name: 'movieId', required: false, description: 'Lọc theo phim (UUID)' })
  @ApiQuery({ name: 'page', required: false, description: 'Trang (mặc định 1)', example: '1' })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Số phần tử/trang (mặc định 20, tối đa 50)',
    example: '20',
  })
  @ApiOkResponse({ description: '{ items, total, page, limit, totalPages }' })
  getComments(
    @Query('movieId') movieId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.commentsService.findAllForAdmin(
      movieId || undefined,
      Number.isFinite(pageNum) ? pageNum : 1,
      Number.isFinite(limitNum) ? limitNum : 20,
    );
  }
}
