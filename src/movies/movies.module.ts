import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movie } from './movie.entity';
import { Genre } from '../genres/genre.entity';
import { Actor } from '../actors/actor.entity';
import { Tag } from '../tags/tag.entity';
import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';
import { PlaybackRateLimitService } from './playback-rate-limit.service';
import { PlaybackRateLimitGuard } from './guards/playback-rate-limit.guard';
import { AuthModule } from '../auth/auth.module';
import { RatingsModule } from '../ratings/ratings.module';
import { CommentsModule } from '../comments/comments.module';
import { WatchHistoryModule } from '../watch-history/watch-history.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Movie, Genre, Actor, Tag]),
    AuthModule,
    RatingsModule,
    CommentsModule,
    WatchHistoryModule,
  ],
  controllers: [MoviesController],
  providers: [MoviesService, PlaybackRateLimitService, PlaybackRateLimitGuard],
  exports: [MoviesService],
})
export class MoviesModule {}
