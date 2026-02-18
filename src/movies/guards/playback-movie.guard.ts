import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

/**
 * Dùng sau JwtAuthGuard trên route HLS. Nếu request dùng playback token (playback: true)
 * thì kiểm tra movieId trong URL phải trùng với movieId trong token → chống dùng token phim A để xem phim B.
 */
@Injectable()
export class PlaybackMovieGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      user?: { playback?: boolean; movieId?: string };
      params?: { id?: string };
    }>();
    const user = request.user;
    const movieId = request.params?.id;
    if (user?.playback === true && user.movieId && movieId && user.movieId !== movieId) {
      throw new ForbiddenException('Token phát không hợp lệ cho phim này');
    }
    return true;
  }
}
