import { Module } from '@nestjs/common';
import { SeedService } from './seed.service';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { GenresModule } from '../genres/genres.module';
import { MoviesModule } from '../movies/movies.module';
import { RatingsModule } from '../ratings/ratings.module';
import { CommentsModule } from '../comments/comments.module';
import { WatchHistoryModule } from '../watch-history/watch-history.module';
import { ActorsModule } from '../actors/actors.module';
import { TagsModule } from '../tags/tags.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { RolesModule } from '../roles/roles.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    PermissionsModule,
    RolesModule,
    GenresModule,
    MoviesModule,
    ActorsModule,
    RatingsModule,
    CommentsModule,
    WatchHistoryModule,
    TagsModule,
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
