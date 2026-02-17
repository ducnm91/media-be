import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
} from 'typeorm';
import { Genre } from '../genres/genre.entity';
import { Actor } from '../actors/actor.entity';
import { Tag } from '../tags/tag.entity';

export enum MovieStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'varchar', length: 320, nullable: true })
  slug: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  posterUrl: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  trailerUrl: string | null;

  /** Đường dẫn file HLS manifest (.m3u8) trên R2, ví dụ: movies/abc-uuid/master.m3u8 */
  @Column({ type: 'varchar', length: 512, nullable: true })
  hlsManifestKey: string | null;

  @Column({ type: 'int', nullable: true })
  releaseYear: number | null;

  @Column({ type: 'int', nullable: true, comment: 'Thời lượng (phút)' })
  durationMinutes: number | null;

  @Column({ type: 'int', default: 0, comment: 'Số lượt xem (tăng khi gọi POST /movies/:id/view)' })
  viewCount: number;

  @Column({ type: 'enum', enum: MovieStatus, default: MovieStatus.ACTIVE })
  status: MovieStatus;

  @ManyToMany(() => Actor, (actor) => actor.movies, { cascade: ['insert', 'update'], eager: false })
  @JoinTable({
    name: 'movie_actors',
    joinColumn: { name: 'movieId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'actorId', referencedColumnName: 'id' },
  })
  actors: Actor[];

  @ManyToMany(() => Tag, (tag) => tag.movies, { cascade: ['insert', 'update'], eager: false })
  @JoinTable({
    name: 'movie_tags',
    joinColumn: { name: 'movieId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: Tag[];

  @Column('uuid')
  genreId: string;

  @ManyToOne(() => Genre, (genre) => genre.movies, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'genreId' })
  genre: Genre;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
