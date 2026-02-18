import { Injectable, OnModuleInit } from '@nestjs/common';
import { PermissionsService } from '../permissions/permissions.service';
import { RolesService } from '../roles/roles.service';

/** Danh sách permission code cần có để role admin hoạt động đúng */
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

/**
 * Chạy khi app khởi động: đảm bảo role "user" (và nếu cần "admin" + permissions) tồn tại.
 * Giúp production không bắt buộc chạy seed trước khi user đầu tiên đăng ký.
 */
@Injectable()
export class BootstrapService implements OnModuleInit {
  constructor(
    private readonly permissionsService: PermissionsService,
    private readonly rolesService: RolesService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.ensureDefaultRoles();
  }

  private async ensureDefaultRoles(): Promise<void> {
    const userRole = await this.rolesService.findByName('user');
    if (userRole) {
      return; // Đã có role user, không cần làm gì
    }

    // Chưa có role "user" → tạo permissions (nếu thiếu) và role user (và admin)
    for (const code of PERMISSION_CODES) {
      const existing = await this.permissionsService.findByCode(code);
      if (!existing) {
        await this.permissionsService.create({ code, name: code });
      }
    }

    const allPermissions = await this.permissionsService.findAll();
    const permissionIds = allPermissions.map((p) => p.id);

    await this.rolesService.create({
      name: 'user',
      description: 'Người dùng thường',
      permissionIds: [],
    });

    const adminRole = await this.rolesService.findByName('admin');
    if (!adminRole) {
      await this.rolesService.create({
        name: 'admin',
        description: 'Quản trị viên',
        permissionIds,
      });
    }
  }
}
