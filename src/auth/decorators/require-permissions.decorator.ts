import { SetMetadata } from '@nestjs/common';

export const REQUIRE_PERMISSIONS_KEY = 'require_permissions';

/**
 * Yêu cầu user phải có TẤT CẢ các permission liệt kê thì mới được truy cập route.
 * Dùng kèm PermissionsGuard: @UseGuards(JwtAuthGuard, PermissionsGuard) @RequirePermissions('movies:create')
 */
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(REQUIRE_PERMISSIONS_KEY, permissions);
