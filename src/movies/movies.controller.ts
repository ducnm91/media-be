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
  Res,
  Req,
  NotFoundException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import type { Response, Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { MoviesService } from './movies.service';
import { RatingsService } from '../ratings/ratings.service';
import { CommentsService } from '../comments/comments.service';
import { WatchHistoryService } from '../watch-history/watch-history.service';
import { R2Service } from '../r2/r2.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { Movie, MovieStatus } from './movie.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/user.entity';
import type { UserWithPermissions } from '../users/user.entity';
import { PlaybackMovieGuard } from './guards/playback-movie.guard';
import { PlaybackRateLimitGuard } from './guards/playback-rate-limit.guard';

@ApiTags('movies')
@Controller('movies')
export class MoviesController {
  constructor(
    private readonly moviesService: MoviesService,
    private readonly ratingsService: RatingsService,
    private readonly commentsService: CommentsService,
    private readonly watchHistoryService: WatchHistoryService,
    private readonly r2Service: R2Service,
    private readonly config: ConfigService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Danh sách phim (public)',
    description: [
      'Trả về danh sách phim có phân trang, tìm kiếm, lọc thể loại, lọc theo điểm/lượt xem và sắp xếp.',
      '',
      '**Hướng dẫn:**',
      '- Dùng `page` và `limit` để phân trang (mặc định page=1, limit=10, tối đa 50/trang).',
      '- `genreId`: UUID thể loại, chỉ lấy phim thuộc thể loại đó.',
      '- `q`: tìm trong title và description (không phân biệt hoa thường).',
      '- `minRating`: chỉ phim có điểm trung bình >= giá trị (1–5).',
      '- `minViewCount` / `maxViewCount`: lọc theo khoảng lượt xem.',
      '- `sortBy`: createdAt (mặc định) | viewCount | rating. Kết hợp với `order`: asc hoặc desc.',
      '',
      '**Ví dụ:**',
      '- `GET /movies?page=1&limit=12` — trang 1, 12 phim.',
      '- `GET /movies?sortBy=viewCount&order=desc` — xem nhiều nhất trước.',
      '- `GET /movies?minRating=4&sortBy=rating&order=desc` — từ 4 sao, sắp theo điểm cao.',
    ].join('\n'),
  })
  @ApiQuery({ name: 'genreId', required: false, description: 'Lọc theo thể loại (UUID)' })
  @ApiQuery({ name: 'q', required: false, description: 'Tìm kiếm theo tên hoặc mô tả phim' })
  @ApiQuery({ name: 'page', required: false, description: 'Trang (mặc định 1)', example: '1' })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Số phần tử/trang (mặc định 10, tối đa 50)',
    example: '12',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    description: 'Sắp xếp theo: createdAt | viewCount | rating',
    example: 'viewCount',
  })
  @ApiQuery({
    name: 'order',
    required: false,
    description: 'Thứ tự: asc (thấp→cao) hoặc desc (cao→thấp)',
    example: 'desc',
  })
  @ApiQuery({
    name: 'minRating',
    required: false,
    description: 'Lọc phim có điểm trung bình >= (1–5). VD: 4 = từ 4 sao trở lên',
    example: '4',
  })
  @ApiQuery({
    name: 'minViewCount',
    required: false,
    description: 'Lọc phim có lượt xem >= (số nguyên). Có thể kết hợp với minRating.',
  })
  @ApiQuery({
    name: 'maxViewCount',
    required: false,
    description: 'Lọc phim có lượt xem <= (số nguyên). Có thể kết hợp với minRating.',
  })
  @ApiQuery({
    name: 'actorId',
    required: false,
    description: 'Lọc phim theo diễn viên (UUID của actor trong bảng actors).',
  })
  @ApiQuery({
    name: 'tagId',
    required: false,
    description: 'Lọc phim theo tag (UUID của tag trong bảng tags).',
  })
  @ApiOkResponse({
    description:
      'Trả về { items: Movie[], total, page, limit, totalPages }. Mỗi item có id, title, slug, description, posterUrl, trailerUrl, viewCount, genreId, genre, ...',
  })
  findAll(
    @Query('genreId') genreId?: string,
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('minRating') minRating?: string,
    @Query('minViewCount') minViewCount?: string,
    @Query('maxViewCount') maxViewCount?: string,
    @Query('actorId') actorId?: string,
    @Query('tagId') tagId?: string,
    @CurrentUser() user?: UserWithPermissions,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const sortByVal = (sortBy === 'viewCount' || sortBy === 'rating' ? sortBy : 'createdAt') as
      | 'createdAt'
      | 'viewCount'
      | 'rating';
    const orderVal = (order === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc';
    const minRatingNum = minRating != null ? parseInt(minRating, 10) : undefined;
    const minViewCountNum = minViewCount != null ? parseInt(minViewCount, 10) : undefined;
    const maxViewCountNum = maxViewCount != null ? parseInt(maxViewCount, 10) : undefined;
    const includeInactive = user?.permissionCodes?.includes('movies:read_inactive') ?? false;
    return this.moviesService.findAll(
      genreId,
      q,
      pageNum,
      limitNum,
      sortByVal,
      orderVal,
      Number.isFinite(minRatingNum) ? minRatingNum : undefined,
      Number.isFinite(minViewCountNum) ? minViewCountNum : undefined,
      Number.isFinite(maxViewCountNum) ? maxViewCountNum : undefined,
      actorId,
      tagId,
      includeInactive,
    );
  }

  @Get(':id/full')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Chi tiết phim đầy đủ',
    description:
      'Trả về phim kèm genre, ratingSummary (average, count), commentCount. Nếu gửi Bearer token: thêm myRating (điểm user đã chấm), myProgress (số giây đã xem). Token tùy chọn — không gửi vẫn 200, chỉ không có myRating/myProgress.',
  })
  @ApiOkResponse({
    description: 'Phim + genre + ratingSummary + commentCount + myRating? + myProgress?',
  })
  async findOneFull(@Param('id') id: string, @CurrentUser() user?: UserWithPermissions) {
    const movie = await this.moviesService.findOne(id);
    if (
      movie.status === MovieStatus.INACTIVE &&
      (!user || !user.permissionCodes?.includes('movies:read_inactive'))
    ) {
      throw new NotFoundException('Phim không tồn tại');
    }
    const [ratingSummary, commentCount] = await Promise.all([
      this.ratingsService.getSummary(id),
      this.commentsService.countByMovie(id),
    ]);
    const result: Record<string, unknown> = {
      ...movie,
      ratingSummary,
      commentCount,
    };
    if (user) {
      const [myRating, myProgress] = await Promise.all([
        this.ratingsService.getUserRating(id, user.id),
        this.watchHistoryService.getProgress(id, user.id),
      ]);
      result.myRating = myRating;
      result.myProgress = myProgress?.progressSeconds ?? null;
    }
    return result;
  }

  @Get(':id/stream-url')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lấy URL phát + playback token (bắt buộc token: user hoặc guest)',
    description:
      'Gửi Bearer token (đăng nhập hoặc guest từ POST /auth/guest-token). Trả về url và playback_token (hết hạn 5 phút). Dùng playback_token làm Bearer khi request HLS để chống share link. R2 private: url trỏ proxy backend; R2 public: url trỏ R2, vẫn trả playback_token nếu cần kiểm soát.',
  })
  @ApiOkResponse({
    description: '{ url, playback_token?, expires_in? }. R2 private có playback_token (5 phút).',
  })
  async getStreamUrl(
    @Param('id') id: string,
    @Req() req: Request & { user?: { id?: string; guestSessionId?: string } },
    @CurrentUser() user?: { id?: string; guestSessionId?: string },
  ) {
    const movie = await this.moviesService.findOne(id);
    if (movie.status === MovieStatus.INACTIVE) throw new NotFoundException('Phim không tồn tại');
    if (!movie.hlsManifestKey) throw new NotFoundException('Phim chưa có stream HLS');
    const publicUrl = this.r2Service.getPublicUrl(movie.hlsManifestKey);
    const base = this.config.get<string>('APP_URL') ?? `${req.protocol}://${req.get('host')}`;
    const sessionId = user?.id ?? user?.guestSessionId;
    if (publicUrl) {
      if (sessionId) {
        const { playback_token, expires_in } = this.authService.issuePlaybackToken(id, sessionId);
        return { url: publicUrl, playback_token, expires_in };
      }
      return { url: publicUrl };
    }
    if (!sessionId) throw new NotFoundException('Cần token để lấy link phát');
    const { playback_token, expires_in } = this.authService.issuePlaybackToken(id, sessionId);
    const proxyUrl = `${base.replace(/\/$/, '')}/movies/${id}/hls`;
    return { url: proxyUrl, playback_token, expires_in };
  }

  @Post(':id/view')
  @ApiOperation({
    summary: 'Tăng lượt xem phim',
    description:
      'Cộng 1 vào lượt xem phim. Gọi khi user mở trang chi tiết hoặc bắt đầu phát (public, không cần token). Trả về { viewCount } — tổng lượt xem sau khi tăng. Ví dụ: POST /movies/abc-123/view.',
  })
  @ApiOkResponse({ description: '{ viewCount } — tổng lượt xem sau khi tăng' })
  async incrementView(@Param('id') id: string) {
    return this.moviesService.incrementViewCount(id);
  }

  @Get(':id/upload-url')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('movies:create')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lấy presigned URL để upload file lên R2' })
  @ApiQuery({
    name: 'filename',
    required: true,
    description: 'Tên file (vd: master.m3u8, segment0.ts)',
  })
  @ApiQuery({
    name: 'contentType',
    required: false,
    description: 'Content-Type (mặc định application/octet-stream)',
  })
  @ApiOkResponse({
    description:
      '{ url, key } — PUT file lên url, sau đó PATCH movie với hlsManifestKey = key cho file .m3u8',
  })
  async getUploadUrl(
    @Param('id') id: string,
    @Query('filename') filename: string,
    @Query('contentType') contentType?: string,
  ) {
    await this.moviesService.findOne(id);
    if (!this.r2Service.isConfigured()) throw new NotFoundException('R2 chưa cấu hình');
    const key = `movies/${id}/${filename}`;
    const url = await this.r2Service.getPresignedUploadUrl(
      key,
      900,
      contentType ?? 'application/octet-stream',
    );
    if (!url) throw new NotFoundException('Không tạo được presigned URL');
    return { url, key };
  }

  @Get(':id/hls')
  @UseGuards(JwtAuthGuard, PlaybackMovieGuard, PlaybackRateLimitGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Proxy manifest HLS từ R2',
    description:
      'Bearer = playback_token hoặc user/guest token. Có rate limit theo playback token (20 req/s) để chặn tải hàng loạt.',
  })
  async streamHlsManifest(@Param('id') id: string, @Res() res: Response) {
    const movie = await this.moviesService.findOne(id);
    if (movie.status === MovieStatus.INACTIVE) throw new NotFoundException('Phim không tồn tại');
    if (!movie.hlsManifestKey || !this.r2Service.isConfigured()) {
      throw new NotFoundException('Phim không có stream hoặc R2 chưa cấu hình');
    }
    const obj = await this.r2Service.getObjectStream(movie.hlsManifestKey);
    if (!obj) throw new NotFoundException('Không đọc được manifest từ R2');
    this.setNoCacheHeaders(res);
    res.setHeader('Content-Type', obj.contentType ?? 'application/vnd.apple.mpegurl');
    if (obj.contentLength != null) res.setHeader('Content-Length', String(obj.contentLength));
    obj.stream.pipe(res);
  }

  @Get(':id/hls/:subdir/:file')
  @UseGuards(JwtAuthGuard, PlaybackMovieGuard, PlaybackRateLimitGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Proxy segment HLS (thư mục con)' })
  async streamHlsSegmentSubdir(
    @Param('id') id: string,
    @Param('subdir') subdir: string,
    @Param('file') file: string,
    @Res() res: Response,
  ) {
    await this.streamHlsFile(id, `${subdir}/${file}`, res);
  }

  @Get(':id/hls/:file')
  @UseGuards(JwtAuthGuard, PlaybackMovieGuard, PlaybackRateLimitGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Proxy segment HLS (cùng thư mục manifest)' })
  async streamHlsSegment(
    @Param('id') id: string,
    @Param('file') file: string,
    @Res() res: Response,
  ) {
    await this.streamHlsFile(id, file, res);
  }

  private setNoCacheHeaders(res: Response): void {
    res.setHeader('Cache-Control', 'no-store, no-cache, private, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline');
  }

  private async streamHlsFile(movieId: string, pathSegment: string, res: Response): Promise<void> {
    const movie = await this.moviesService.findOne(movieId);
    if (movie.status === MovieStatus.INACTIVE) throw new NotFoundException('Phim không tồn tại');
    if (!movie.hlsManifestKey || !this.r2Service.isConfigured()) {
      throw new NotFoundException('Phim không có stream hoặc R2 chưa cấu hình');
    }
    const dir = movie.hlsManifestKey.replace(/\/[^/]+$/, '');
    const key = dir ? `${dir}/${pathSegment}` : pathSegment;
    const obj = await this.r2Service.getObjectStream(key);
    if (!obj) throw new NotFoundException('Không đọc được file từ R2');
    this.setNoCacheHeaders(res);
    res.setHeader('Content-Type', obj.contentType ?? 'application/octet-stream');
    if (obj.contentLength != null) res.setHeader('Content-Length', String(obj.contentLength));
    obj.stream.pipe(res);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết phim (public)' })
  @ApiOkResponse({ description: 'Chi tiết phim' })
  findOne(@Param('id') id: string) {
    return this.moviesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('movies:create')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tạo phim' })
  @ApiCreatedResponse({ description: 'Phim đã tạo', type: Movie })
  create(@Body() dto: CreateMovieDto) {
    return this.moviesService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('movies:update')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật phim' })
  @ApiOkResponse({ description: 'Phim đã cập nhật', type: Movie })
  update(@Param('id') id: string, @Body() dto: UpdateMovieDto) {
    return this.moviesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('movies:delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa phim (soft delete)' })
  remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }
}
