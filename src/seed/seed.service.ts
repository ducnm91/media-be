import { Injectable, ConflictException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { UsersService } from '../users/users.service';
import { GenresService } from '../genres/genres.service';
import { MoviesService } from '../movies/movies.service';
import { RatingsService } from '../ratings/ratings.service';
import { CommentsService } from '../comments/comments.service';
import { WatchHistoryService } from '../watch-history/watch-history.service';
import { UserRole } from '../users/user.entity';

@Injectable()
export class SeedService {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly genresService: GenresService,
    private readonly moviesService: MoviesService,
    private readonly ratingsService: RatingsService,
    private readonly commentsService: CommentsService,
    private readonly watchHistoryService: WatchHistoryService,
  ) {}

  async run(): Promise<void> {
    console.log('🌱 Bắt đầu seed data test...');
    await this.createTestUsers();
    await this.createTestGenres();
    await this.createTestMovies();
    await this.createTestRatings();
    await this.createTestComments();
    await this.createTestWatchHistory();
    console.log('✅ Seed hoàn tất.');
  }

  private async createTestUsers(): Promise<void> {
    const users = [
      { email: 'admin@test.com', password: 'password123', role: UserRole.ADMIN },
      { email: 'user@test.com', password: 'password123', role: UserRole.USER },
    ];
    for (const u of users) {
      try {
        const res = await this.authService.register({ email: u.email, password: u.password });
        if (u.role === UserRole.ADMIN) {
          await this.usersService.updateRole(res.user.id, UserRole.ADMIN);
        }
        console.log('  → User:', u.email);
      } catch (e) {
        if (e instanceof ConflictException) {
          console.log('  → User đã tồn tại:', u.email);
        } else {
          throw e;
        }
      }
    }
  }

  private async createTestGenres(): Promise<void> {
    const genres = [
      { name: 'Hành động', description: 'Phim hành động, phiêu lưu' },
      { name: 'Tình cảm', description: 'Phim tình cảm, lãng mạn' },
      { name: 'Hài', description: 'Phim hài kịch' },
      { name: 'Kinh dị', description: 'Phim kinh dị, bí ẩn' },
    ];
    for (const g of genres) {
      try {
        await this.genresService.create(g);
        console.log('  → Genre:', g.name);
      } catch (e) {
        if (e instanceof ConflictException) {
          console.log('  → Genre đã tồn tại:', g.name);
        } else {
          throw e;
        }
      }
    }
  }

  private async createTestMovies(): Promise<void> {
    const genres = await this.genresService.findAll();
    if (genres.length === 0) {
      console.log('  → Bỏ qua movies (chưa có genre).');
      return;
    }
    const byName = (name: string) => genres.find((g) => g.name === name) ?? genres[0];

    const movies = [
      {
        title: 'Avengers: Endgame',
        genreId: byName('Hành động').id,
        description: 'Avengers tập hợp lần cuối chống Thanos.',
        releaseYear: 2019,
        durationMinutes: 181,
      },
      {
        title: 'Titanic',
        genreId: byName('Tình cảm').id,
        description: 'Chuyện tình trên chuyến tàu định mệnh.',
        releaseYear: 1997,
        durationMinutes: 194,
      },
      {
        title: 'The Conjuring',
        genreId: byName('Kinh dị').id,
        description: 'Phim kinh dị dựa trên câu chuyện có thật.',
        releaseYear: 2013,
        durationMinutes: 112,
      },
    ];

    for (const m of movies) {
      try {
        await this.moviesService.create(m);
        console.log('  → Movie:', m.title);
      } catch (e) {
        if (e instanceof ConflictException) {
          console.log('  → Movie đã tồn tại (slug):', m.title);
        } else {
          throw e;
        }
      }
    }
  }

  private async createTestRatings(): Promise<void> {
    const admin = await this.usersService.findByEmail('admin@test.com');
    const user = await this.usersService.findByEmail('user@test.com');
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 100);
    if (!admin || !user || movies.length === 0) {
      console.log('  → Bỏ qua ratings (chưa đủ user/phim).');
      return;
    }
    const ratings: { movieIndex: number; userId: string; score: number }[] = [
      { movieIndex: 0, userId: admin.id, score: 5 },
      { movieIndex: 0, userId: user.id, score: 4 },
      { movieIndex: 1, userId: admin.id, score: 4 },
      { movieIndex: 1, userId: user.id, score: 5 },
      { movieIndex: 2, userId: user.id, score: 3 },
    ];
    for (const r of ratings) {
      const movie = movies[r.movieIndex];
      if (!movie) continue;
      await this.ratingsService.rate(movie.id, r.userId, r.score);
    }
    console.log('  → Ratings:', ratings.length, 'đánh giá');
  }

  private async createTestComments(): Promise<void> {
    const admin = await this.usersService.findByEmail('admin@test.com');
    const user = await this.usersService.findByEmail('user@test.com');
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 100);
    if (!admin || !user || movies.length === 0) {
      console.log('  → Bỏ qua comments (chưa đủ user/phim).');
      return;
    }
    const [movie1, movie2] = movies;
    if (movie1) {
      const c1 = await this.commentsService.create(movie1.id, admin.id, {
        content: 'Phim hay, đáng xem!',
      });
      await this.commentsService.create(movie1.id, user.id, {
        content: 'Đồng ý, phần cuối rất cảm động.',
        parentId: c1.id,
      });
    }
    if (movie2) {
      await this.commentsService.create(movie2.id, user.id, {
        content: 'Bộ phim kinh điển.',
      });
    }
    console.log('  → Comments: đã tạo vài bình luận + reply');
  }

  private async createTestWatchHistory(): Promise<void> {
    const user = await this.usersService.findByEmail('user@test.com');
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 100);
    if (!user || movies.length === 0) {
      console.log('  → Bỏ qua watch history (chưa đủ user/phim).');
      return;
    }
    const [m1, m2] = movies;
    if (m1) await this.watchHistoryService.saveProgress(m1.id, user.id, 3600);
    if (m2) await this.watchHistoryService.saveProgress(m2.id, user.id, 1200);
    console.log('  → Watch history: đã tạo tiến độ xem mẫu');
  }
}
