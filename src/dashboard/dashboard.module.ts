import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movie } from '../movies/movie.entity';
import { User } from '../users/user.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { MoviesModule } from '../movies/movies.module';
import { CommentsModule } from '../comments/comments.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Movie, User]), AuthModule, MoviesModule, CommentsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
