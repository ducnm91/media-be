import { Injectable } from '@nestjs/common';

/**
 * Sliding window: tối đa N request trong 1 giây cho mỗi key (sub:movieId).
 * Dùng cho playback token để chặn tải hàng loạt, không ảnh hưởng xem/seek bình thường.
 */
/** Tối đa request/giây cho mỗi (session, movie) — đủ cho xem/seek, chặn tải hàng loạt */
const MAX_REQUESTS_PER_SECOND = 20;

@Injectable()
export class PlaybackRateLimitService {
  private readonly store = new Map<string, number[]>();
  private readonly windowMs = 1000;

  /**
   * Kiểm tra và ghi nhận 1 request. Trả về true nếu cho phép, false nếu vượt limit.
   */
  checkAndRecord(key: string): boolean {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    let timestamps = this.store.get(key) ?? [];
    timestamps = timestamps.filter((t) => t > cutoff);
    if (timestamps.length >= MAX_REQUESTS_PER_SECOND) {
      return false;
    }
    timestamps.push(now);
    this.store.set(key, timestamps);
    return true;
  }
}
