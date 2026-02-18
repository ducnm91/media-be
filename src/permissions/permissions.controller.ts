import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { Permission } from './permission.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

@ApiTags('permissions')
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('permissions:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Danh sách permission (để gán cho role)' })
  @ApiOkResponse({ description: 'Danh sách permission', type: [Permission] })
  findAll(): Promise<Permission[]> {
    return this.permissionsService.findAll();
  }
}
