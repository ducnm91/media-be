import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/user.entity';

export const ROLES_KEY = 'roles';

/**
 * Chỉ định role được phép truy cập route.
 * Dùng kèm RolesGuard: @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN)
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
