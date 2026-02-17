import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movie } from './movie.entity';
import { Genre } from '../genres/genre.entity';
import { Rating } from '../ratings/rating.entity';
import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';
import { AuthModule } from '../auth/auth.module';
import { RatingsModule } from '../ratings/ratings.module';
import { CommentsModule } from '../comments/comments.module';
import { WatchHistoryModule } from '../watch-history/watch-history.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Movie, Genre, Rating]),
    AuthModule,
    RatingsModule,
    CommentsModule,
    WatchHistoryModule,
  ],
  controllers: [MoviesController],
  providers: [MoviesService],
  exports: [MoviesService],
})
export class MoviesModule {}
