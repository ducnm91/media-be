import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { Role } from './role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto, SetRolePermissionsDto } from './dto/update-role.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

@ApiTags('roles')
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('roles:read')
@ApiBearerAuth()
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách role (có kèm permissions)' })
  @ApiOkResponse({ description: 'Danh sách role', type: [Role] })
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết role' })
  @ApiOkResponse({ description: 'Role kèm permissions', type: Role })
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @RequirePermissions('roles:write')
  @ApiOperation({ summary: 'Tạo role (chỉ khi có quyền roles:write)' })
  @ApiCreatedResponse({ description: 'Role đã tạo', type: Role })
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('roles:write')
  @ApiOperation({ summary: 'Cập nhật role' })
  @ApiOkResponse({ description: 'Role đã cập nhật', type: Role })
  update(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(id, dto);
  }

  @Patch(':id/permissions')
  @RequirePermissions('roles:write')
  @ApiOperation({ summary: 'Gán danh sách permission cho role' })
  @ApiOkResponse({ description: 'Role sau khi cập nhật permissions', type: Role })
  setPermissions(@Param('id') id: string, @Body() dto: SetRolePermissionsDto) {
    return this.rolesService.setPermissions(id, dto.permissionIds);
  }

  @Delete(':id')
  @RequirePermissions('roles:write')
  @ApiOperation({ summary: 'Xóa role' })
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
