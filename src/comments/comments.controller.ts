import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/user.entity';
import type { UserWithPermissions } from '../users/user.entity';

@ApiTags('comments')
@Controller('movies')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get(':id/comments')
  @ApiOperation({
    summary: 'Danh sách bình luận của phim',
    description:
      'Public. Trả về comment gốc (root) có kèm replies, có phân trang. Query: page (mặc định 1), limit (mặc định 10, tối đa 50). Ví dụ: GET /movies/abc-123/comments?page=1&limit=10.',
  })
  @ApiQuery({ name: 'page', required: false, description: 'Trang (mặc định 1)', example: '1' })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Số comment root/trang (mặc định 10, tối đa 50)',
    example: '10',
  })
  @ApiOkResponse({ description: 'items (comment root + replies), total, page, limit, totalPages' })
  findByMovie(
    @Param('id') movieId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.commentsService.findByMovie(movieId, pageNum, limitNum);
  }

  @Post(':id/comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Thêm bình luận (cần đăng nhập)' })
  @ApiCreatedResponse({ description: 'Comment đã tạo' })
  create(@Param('id') movieId: string, @Body() dto: CreateCommentDto, @CurrentUser() user: User) {
    return this.commentsService.create(movieId, user.id, dto);
  }

  @Patch(':movieId/comments/:commentId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sửa bình luận (chỉ chủ comment)' })
  @ApiOkResponse({ description: 'Comment đã cập nhật' })
  update(
    @Param('commentId') commentId: string,
    @Body() dto: UpdateCommentDto,
    @CurrentUser() user: User,
  ) {
    return this.commentsService.update(commentId, user.id, dto);
  }

  @Delete(':movieId/comments/:commentId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa bình luận (chủ comment hoặc admin)' })
  remove(@Param('commentId') commentId: string, @CurrentUser() user: UserWithPermissions) {
    return this.commentsService.remove(
      commentId,
      user.id,
      user.permissionCodes?.includes('comments:delete') ?? false,
    );
  }
}
