import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WatchHistory } from './watch-history.entity';
import { Movie } from '../movies/movie.entity';

@Injectable()
export class WatchHistoryService {
  constructor(
    @InjectRepository(WatchHistory)
    private readonly watchHistoryRepository: Repository<WatchHistory>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async saveProgress(
    movieId: string,
    userId: string,
    progressSeconds: number,
  ): Promise<WatchHistory> {
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Phim không tồn tại');

    let record = await this.watchHistoryRepository.findOne({
      where: { movieId, userId },
    });
    if (record) {
      record.progressSeconds = progressSeconds;
      record.lastWatchedAt = new Date();
      return this.watchHistoryRepository.save(record);
    }
    record = this.watchHistoryRepository.create({
      movieId,
      userId,
      progressSeconds,
    });
    return this.watchHistoryRepository.save(record);
  }

  async getProgress(movieId: string, userId: string): Promise<{ progressSeconds: number } | null> {
    const record = await this.watchHistoryRepository.findOne({
      where: { movieId, userId },
    });
    return record ? { progressSeconds: record.progressSeconds } : null;
  }

  async getMyHistory(userId: string): Promise<WatchHistory[]> {
    return this.watchHistoryRepository.find({
      where: { userId },
      relations: ['movie', 'movie.genre'],
      order: { lastWatchedAt: 'DESC' },
    });
  }
}
