import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';

export type UserWithPermissions = {
  id: string;
  email: string;
  roleId: string;
  permissionCodes?: string[];
};

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      REQUIRE_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermissions?.length) {
      return true;
    }
    const request = context.switchToHttp().getRequest<{ user?: UserWithPermissions }>();
    const user = request.user;
    const codes = user?.permissionCodes ?? [];
    return requiredPermissions.every((p) => codes.includes(p));
  }
}
