import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';

@ApiTags('comments')
@Controller('movies')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get(':id/comments')
  @ApiOperation({ summary: 'Danh sách bình luận của phim (public)' })
  @ApiOkResponse({ description: 'Danh sách comment (có reply)' })
  findByMovie(@Param('id') movieId: string) {
    return this.commentsService.findByMovie(movieId);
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
  remove(@Param('commentId') commentId: string, @CurrentUser() user: User) {
    return this.commentsService.remove(commentId, user.id, user.role === UserRole.ADMIN);
  }
}
