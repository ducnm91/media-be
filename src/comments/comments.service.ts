import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { Movie } from '../movies/movie.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async create(movieId: string, userId: string, dto: CreateCommentDto): Promise<Comment> {
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Phim không tồn tại');

    const comment = this.commentRepository.create({
      movieId,
      userId,
      content: dto.content.trim(),
      parentId: dto.parentId ?? null,
    });
    return this.commentRepository.save(comment);
  }

  async findByMovie(
    movieId: string,
    page = 1,
    limit = 10,
  ): Promise<{
    items: Record<string, unknown>[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Phim không tồn tại');

    const safeLimit = Math.min(Math.max(1, limit), 50);
    const safePage = Math.max(1, page);

    const [items, total] = await this.commentRepository.findAndCount({
      where: { movieId, parentId: IsNull() },
      relations: ['user', 'replies', 'replies.user'],
      order: { createdAt: 'DESC' },
      take: safeLimit,
      skip: (safePage - 1) * safeLimit,
    });
    const totalPages = Math.ceil(total / safeLimit) || 1;
    return {
      items: items.map((c) => this.toResponse(c)),
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
    };
  }

  private toResponse(comment: Comment): Record<string, unknown> {
    const user = comment.user as { id: string; email: string } | undefined;
    const replyList = (comment.replies ?? []).map((r) => this.toResponse(r));
    return {
      id: comment.id,
      content: comment.content,
      movieId: comment.movieId,
      parentId: comment.parentId,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      user: user ? { id: user.id, email: user.email } : undefined,
      replies: replyList,
    };
  }

  async countByMovie(movieId: string): Promise<number> {
    return this.commentRepository.count({ where: { movieId } });
  }

  async findOne(id: string): Promise<Comment> {
    const comment = await this.commentRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!comment) throw new NotFoundException('Bình luận không tồn tại');
    return comment;
  }

  async update(id: string, userId: string, dto: UpdateCommentDto): Promise<Comment> {
    const comment = await this.findOne(id);
    if (comment.userId !== userId) {
      throw new ForbiddenException('Chỉ có thể sửa bình luận của mình');
    }
    comment.content = dto.content.trim();
    return this.commentRepository.save(comment);
  }

  async remove(id: string, userId: string, isAdmin: boolean): Promise<void> {
    const comment = await this.findOne(id);
    if (comment.userId !== userId && !isAdmin) {
      throw new ForbiddenException('Chỉ có thể xóa bình luận của mình');
    }
    await this.commentRepository.remove(comment);
  }
}
