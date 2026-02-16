import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { Movie } from '../movies/movie.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async rate(movieId: string, userId: string, score: number): Promise<Rating> {
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Phim không tồn tại');

    let rating = await this.ratingRepository.findOne({
      where: { movieId, userId },
    });
    if (rating) {
      rating.score = score;
      return this.ratingRepository.save(rating);
    }
    rating = this.ratingRepository.create({ movieId, userId, score });
    return this.ratingRepository.save(rating);
  }

  async getSummary(movieId: string): Promise<{ average: number; count: number }> {
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Phim không tồn tại');

    const result = await this.ratingRepository
      .createQueryBuilder('r')
      .select('AVG(r.score)', 'average')
      .addSelect('COUNT(r.id)', 'count')
      .where('r.movieId = :movieId', { movieId })
      .getRawOne<{ average: string; count: string }>();

    const count = Number(result?.count ?? 0);
    const average = count > 0 ? Number(Number(result?.average).toFixed(2)) : 0;
    return { average, count };
  }

  async getUserRating(movieId: string, userId: string): Promise<number | null> {
    const r = await this.ratingRepository.findOne({
      where: { movieId, userId },
    });
    return r ? r.score : null;
  }
}
