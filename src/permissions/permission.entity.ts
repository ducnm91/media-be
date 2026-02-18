import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToMany } from 'typeorm';
import { Role } from '../roles/role.entity';

/**
 * Permission: quyền hạn theo mã (code), dùng trong @RequirePermissions('code').
 * Ví dụ: movies:create, users:write, dashboard:read.
 */
@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Mã quyền, unique, dùng trong guard và decorator. VD: movies:create */
  @Column({ type: 'varchar', unique: true, length: 64 })
  code: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  name: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];
}
