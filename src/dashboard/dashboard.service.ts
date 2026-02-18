import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Movie } from '../movies/movie.entity';
import { User } from '../users/user.entity';
import { MoviesService } from '../movies/movies.service';

export type DashboardStatsDto = {
  totalMovies: number;
  totalUsers: number;
  totalViews: number;
  newUsersLast7Days: number;
  topMovies: Array<{
    id: string;
    title: string;
    slug: string | null;
    viewCount: number;
    posterUrl: string | null;
  }>;
};

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly moviesService: MoviesService,
  ) {}

  async getStats(): Promise<DashboardStatsDto> {
    const [totalMovies, totalUsers, totalViewsRaw, newUsersLast7Days, topResult] =
      await Promise.all([
        this.movieRepository.count(),
        this.userRepository.count(),
        this.movieRepository
          .createQueryBuilder('movie')
          .select('COALESCE(SUM(movie.viewCount), 0)', 'total')
          .getRawOne<{ total: string }>(),
        (() => {
          const d = new Date();
          d.setDate(d.getDate() - 7);
          return this.userRepository.count({
            where: { createdAt: MoreThanOrEqual(d) },
          });
        })(),
        this.moviesService.findAll(
          undefined,
          undefined,
          1,
          10,
          'viewCount',
          'desc',
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          true, // includeInactive for admin dashboard
        ),
      ]);

    const totalViews = Number(totalViewsRaw?.total ?? 0);
    const topMovies = (topResult.items ?? []).map((m) => ({
      id: m.id,
      title: m.title,
      slug: m.slug ?? null,
      viewCount: m.viewCount ?? 0,
      posterUrl: m.posterUrl ?? null,
    }));

    return {
      totalMovies,
      totalUsers,
      totalViews,
      newUsersLast7Days,
      topMovies,
    };
  }
}
