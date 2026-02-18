import { Injectable, ConflictException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { UsersService } from '../users/users.service';
import { PermissionsService } from '../permissions/permissions.service';
import { RolesService } from '../roles/roles.service';
import { GenresService } from '../genres/genres.service';
import { MoviesService } from '../movies/movies.service';
import { ActorsService } from '../actors/actors.service';
import { RatingsService } from '../ratings/ratings.service';
import { TagsService } from '../tags/tags.service';
import { CommentsService } from '../comments/comments.service';
import { WatchHistoryService } from '../watch-history/watch-history.service';

const PERMISSION_CODES = [
  'movies:create',
  'movies:update',
  'movies:delete',
  'movies:read_inactive',
  'users:read',
  'users:write',
  'dashboard:read',
  'tags:write',
  'genres:write',
  'actors:write',
  'actors:read_inactive',
  'comments:delete',
  'roles:read',
  'roles:write',
  'permissions:read',
] as const;

@Injectable()
export class SeedService {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly permissionsService: PermissionsService,
    private readonly rolesService: RolesService,
    private readonly genresService: GenresService,
    private readonly moviesService: MoviesService,
    private readonly actorsService: ActorsService,
    private readonly ratingsService: RatingsService,
    private readonly tagsService: TagsService,
    private readonly commentsService: CommentsService,
    private readonly watchHistoryService: WatchHistoryService,
  ) {}

  async run(): Promise<void> {
    console.log('🌱 Bắt đầu seed data test...');
    await this.createTestPermissions();
    await this.createTestRoles();
    await this.createTestUsers();
    await this.createTestGenres();
    await this.createTestMovies();
    await this.createTestTags();
    await this.createTestMovieTags();
    await this.createTestActors();
    await this.createTestMovieActors();
    await this.createTestViewCounts();
    await this.createTestRatings();
    await this.createTestComments();
    await this.createTestWatchHistory();
    console.log('✅ Seed hoàn tất.');
  }

  private async createTestPermissions(): Promise<void> {
    for (const code of PERMISSION_CODES) {
      try {
        const existing = await this.permissionsService.findByCode(code);
        if (!existing) {
          await this.permissionsService.create({ code, name: code });
          console.log('  → Permission:', code);
        }
      } catch (e) {
        if (e instanceof ConflictException) {
          console.log('  → Permission đã tồn tại:', code);
        } else {
          throw e;
        }
      }
    }
  }

  private async createTestRoles(): Promise<void> {
    const permissions = await this.permissionsService.findAll();
    const permissionIds = permissions.map((p) => p.id);

    const adminRole = await this.rolesService.findByName('admin');
    if (!adminRole) {
      await this.rolesService.create({
        name: 'admin',
        description: 'Quản trị viên, có đầy đủ quyền',
        permissionIds,
      });
      console.log('  → Role: admin (toàn bộ permissions)');
    }

    const userRole = await this.rolesService.findByName('user');
    if (!userRole) {
      await this.rolesService.create({
        name: 'user',
        description: 'Người dùng thường',
        permissionIds: [],
      });
      console.log('  → Role: user (không permission)');
    }
  }

  private async createTestUsers(): Promise<void> {
    const adminRole = await this.rolesService.findByName('admin');
    if (!adminRole) {
      console.log('  → Bỏ qua users (chưa có role admin).');
      return;
    }
    const users = [
      { email: 'admin@test.com', password: 'password123', isAdmin: true },
      { email: 'user@test.com', password: 'password123', isAdmin: false },
    ];
    for (const u of users) {
      try {
        const res = await this.authService.register({ email: u.email, password: u.password });
        if (u.isAdmin) {
          await this.usersService.updateRoleId(res.user.id, adminRole.id);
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
    const totalMovies = 100;
    const perGenre = Math.ceil(totalMovies / genres.length);
    const descriptions: string[] = [
      'Câu chuyện ly kỳ, đầy cảm xúc.',
      'Tác phẩm điện ảnh đáng xem.',
      'Hành trình phiêu lưu không thể bỏ lỡ.',
      'Kịch bản hay, diễn xuất ấn tượng.',
      'Bộ phim để lại nhiều suy ngẫm.',
    ];
    let created = 0;
    let skipped = 0;
    for (let g = 0; g < genres.length; g++) {
      const genre = genres[g];
      for (let i = 0; i < perGenre; i++) {
        const num = g * perGenre + i + 1;
        const title = `Phim ${genre.name} ${i + 1}`;
        const description = descriptions[num % descriptions.length];
        const releaseYear = 1990 + (num % 35);
        const durationMinutes = 90 + (num % 91);
        try {
          await this.moviesService.create({
            title,
            genreId: genre.id,
            description,
            releaseYear,
            durationMinutes,
          });
          created++;
          if (created <= 3 || created % 25 === 0)
            console.log('  → Movie:', created, '/', totalMovies, title);
        } catch (e) {
          if (e instanceof ConflictException) {
            skipped++;
          } else {
            throw e;
          }
        }
      }
    }
    console.log('  → Movies: đã tạo', created, 'phim, bỏ qua', skipped, '(slug trùng)');
  }

  private async createTestActors(): Promise<void> {
    const actors = [
      { name: 'Robert Downey Jr.', bio: 'Nam diễn viên nổi tiếng với vai Iron Man.' },
      { name: 'Scarlett Johansson', bio: 'Nữ diễn viên Hollywood, nổi tiếng với vai Black Widow.' },
      { name: 'Chris Evans', bio: 'Nam diễn viên thủ vai Captain America.' },
      { name: 'Chris Hemsworth', bio: 'Nam diễn viên thủ vai Thor.' },
      { name: 'Leonardo DiCaprio', bio: 'Nam diễn viên đoạt giải Oscar.' },
      { name: 'Jennifer Lawrence', bio: 'Nữ diễn viên tài năng của Hollywood.' },
    ];
    for (const a of actors) {
      try {
        await this.actorsService.create({ name: a.name, bio: a.bio });
        console.log('  → Actor:', a.name);
      } catch (e) {
        if (e instanceof ConflictException) {
          console.log('  → Actor đã tồn tại:', a.name);
        } else {
          throw e;
        }
      }
    }
  }

  private async createTestMovieActors(): Promise<void> {
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 200);
    const actors = await this.actorsService.findAll();
    if (!actors.length || !movies.length) {
      console.log('  → Bỏ qua gán diễn viên (chưa đủ dữ liệu).');
      return;
    }
    // Gán 2–4 diễn viên ngẫu nhiên cho mỗi phim để có dữ liệu demo
    const actorIds = actors.map((a) => a.id);
    let linked = 0;
    for (let i = 0; i < movies.length; i++) {
      const count = 2 + (i % 3); // 2–4 diễn viên mỗi phim
      const start = i % actorIds.length;
      const picked: string[] = [];
      for (let j = 0; j < count; j++) {
        const idx = (start + j) % actorIds.length;
        if (!picked.includes(actorIds[idx])) {
          picked.push(actorIds[idx]);
        }
      }
      await this.moviesService.update(movies[i].id, { actorIds: picked });
      linked += picked.length;
    }
    console.log('  → Movie actors: đã gán', linked, 'lượt diễn viên cho', movies.length, 'phim');
  }

  private async createTestTags(): Promise<void> {
    const tags = [
      { name: 'Hài hước', description: 'Nội dung vui nhộn, giải trí.' },
      { name: 'Tình cảm', description: 'Chủ đề tình yêu, lãng mạn.' },
      { name: 'Hành động', description: 'Nhiều cảnh hành động, kịch tính.' },
      { name: 'Tâm lý', description: 'Đào sâu nội tâm nhân vật.' },
      { name: 'Gia đình', description: 'Phù hợp xem cùng gia đình.' },
      { name: 'Viễn tưởng', description: 'Khoa học viễn tưởng, thế giới giả tưởng.' },
    ];
    for (const t of tags) {
      try {
        await this.tagsService.create(t);
        console.log('  → Tag:', t.name);
      } catch (e) {
        if (e instanceof ConflictException) {
          console.log('  → Tag đã tồn tại:', t.name);
        } else {
          throw e;
        }
      }
    }
  }

  private async createTestMovieTags(): Promise<void> {
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 200);
    const tags = await this.tagsService.findAll();
    if (!tags.length || !movies.length) {
      console.log('  → Bỏ qua gán tag (chưa đủ dữ liệu).');
      return;
    }
    const tagIds = tags.map((t) => t.id);
    let linked = 0;
    for (let i = 0; i < movies.length; i++) {
      const count = 2 + (i % 3); // 2–4 tag mỗi phim
      const start = (i * 2) % tagIds.length;
      const picked: string[] = [];
      for (let j = 0; j < count; j++) {
        const idx = (start + j) % tagIds.length;
        if (!picked.includes(tagIds[idx])) {
          picked.push(tagIds[idx]);
        }
      }
      await this.moviesService.update(movies[i].id, { tagIds: picked });
      linked += picked.length;
    }
    console.log('  → Movie tags: đã gán', linked, 'lượt tag cho', movies.length, 'phim');
  }

  private async createTestViewCounts(): Promise<void> {
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 150);
    if (movies.length === 0) return;
    for (let i = 0; i < movies.length; i++) {
      const viewCount = 50 + ((i * 37) % 5000);
      await this.moviesService.update(movies[i].id, { viewCount });
    }
    console.log('  → View counts: đã gán fake lượt xem cho', movies.length, 'phim');
  }

  private async createTestRatings(): Promise<void> {
    const admin = await this.usersService.findByEmail('admin@test.com');
    const user = await this.usersService.findByEmail('user@test.com');
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 150);
    if (!admin || !user || movies.length === 0) {
      console.log('  → Bỏ qua ratings (chưa đủ user/phim).');
      return;
    }
    let count = 0;
    for (let i = 0; i < movies.length; i++) {
      const movie = movies[i];
      const scoreAdmin = 1 + ((i * 7) % 5);
      const scoreUser = 1 + ((i * 11 + 1) % 5);
      try {
        await this.ratingsService.rate(movie.id, admin.id, scoreAdmin);
        count++;
      } catch {
        // đã có rating (upsert có thể không trả lỗi tùy impl)
      }
      try {
        await this.ratingsService.rate(movie.id, user.id, scoreUser);
        count++;
      } catch {
        // đã có rating
      }
    }
    console.log('  → Ratings: đã tạo/cập nhật', count, 'đánh giá cho', movies.length, 'phim');
  }

  private async createTestComments(): Promise<void> {
    const admin = await this.usersService.findByEmail('admin@test.com');
    const user = await this.usersService.findByEmail('user@test.com');
    const { items: movies } = await this.moviesService.findAll(undefined, undefined, 1, 150);
    if (!admin || !user || movies.length === 0) {
      console.log('  → Bỏ qua comments (chưa đủ user/phim).');
      return;
    }
    const contents: string[] = [
      'Phim hay, đáng xem!',
      'Nội dung ấn tượng.',
      'Bộ phim để lại nhiều cảm xúc.',
      'Đáng xem một lần.',
      'Diễn xuất tốt.',
      'Kịch bản hấp dẫn.',
      'Bộ phim kinh điển.',
      'Cảm xúc dâng trào.',
      'Xem xong nhớ mãi.',
      'Đạo diễn xử lý tốt.',
      'Âm nhạc hay.',
      'Kết thúc bất ngờ.',
    ];
    const replyContents: string[] = [
      'Đồng ý với bạn.',
      'Phần cuối rất cảm động.',
      'Mình cũng thích phim này.',
    ];
    const users = [admin, user];
    let count = 0;
    for (let i = 0; i < movies.length; i++) {
      const movie = movies[i];
      const numRoots = 5 + (i % 11);
      for (let j = 0; j < numRoots; j++) {
        const author = users[(i + j) % 2];
        const content = contents[(i + j) % contents.length];
        try {
          const c1 = await this.commentsService.create(movie.id, author.id, { content });
          count++;
          if (j % 3 === 0) {
            const replier = users[(i + j + 1) % 2];
            await this.commentsService.create(movie.id, replier.id, {
              content: replyContents[(i + j) % replyContents.length],
              parentId: c1.id,
            });
            count++;
          }
        } catch {
          // bỏ qua lỗi
        }
      }
    }
    console.log(
      '  → Comments: đã tạo',
      count,
      'bình luận (nhiều root comment/phim để test phân trang)',
    );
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
