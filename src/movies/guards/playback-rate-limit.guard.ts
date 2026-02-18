import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { PlaybackRateLimitService } from '../playback-rate-limit.service';

/**
 * Chỉ áp dụng khi request dùng playback token (playback: true).
 * Giới hạn số request/giây theo (sub, movieId) → chặn tải hàng loạt, không ảnh hưởng xem/seek.
 */
@Injectable()
export class PlaybackRateLimitGuard implements CanActivate {
  constructor(private readonly rateLimitService: PlaybackRateLimitService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      user?: { playback?: boolean; sub?: string; movieId?: string };
      params?: { id?: string };
    }>();
    const user = request.user;
    if (!user?.playback || !user.sub || !user.movieId) {
      return true;
    }
    const key = `${user.sub}:${user.movieId}`;
    if (!this.rateLimitService.checkAndRecord(key)) {
      throw new HttpException(
        {
          message: 'Quá nhiều request, vui lòng thử lại sau vài giây.',
          code: 'PLAYBACK_RATE_LIMIT',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
