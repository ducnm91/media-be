import { Controller, Get, Patch, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';
import { UserStatus } from './user.entity';
import { User } from './user.entity';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('users:read')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({
    summary: 'Danh sách user (chỉ admin)',
    description:
      'Phân trang, lọc theo role và status. Trả về items, total, page, limit, totalPages.',
  })
  @ApiQuery({ name: 'page', required: false, description: 'Trang (mặc định 1)', example: '1' })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Số phần tử/trang (mặc định 10, tối đa 50)',
    example: '10',
  })
  @ApiQuery({ name: 'roleId', required: false, description: 'Lọc theo role (UUID)' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: UserStatus,
    description: 'Lọc theo trạng thái',
  })
  @ApiOkResponse({ description: '{ items: User[], total, page, limit, totalPages }' })
  async list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('roleId') roleId?: string,
    @Query('status') status?: UserStatus,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const {
      items,
      total,
      page: p,
      limit: l,
      totalPages,
    } = await this.usersService.findAll(
      Number.isFinite(pageNum) ? pageNum : 1,
      Number.isFinite(limitNum) ? limitNum : 10,
      roleId,
      status,
    );
    return {
      items: items.map((u) => this.toResponse(u)),
      total,
      page: p,
      limit: l,
      totalPages,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết user (chỉ admin)' })
  @ApiOkResponse({ description: 'Thông tin user', type: UserResponseDto })
  async getOne(@Param('id') id: string) {
    const user = await this.usersService.findByIdOrThrow(id);
    return this.toResponse(user);
  }

  @Patch(':id/role')
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Chỉ cập nhật role của user' })
  @ApiOkResponse({ description: 'User sau khi cập nhật', type: UserResponseDto })
  async updateRole(@Param('id') id: string, @Body() dto: UpdateUserRoleDto) {
    const user = await this.usersService.updateRoleId(id, dto.roleId);
    return this.toResponse(user);
  }

  @Put(':id')
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Cập nhật user: email, password, roleId, status' })
  @ApiOkResponse({ description: 'User sau khi cập nhật', type: UserResponseDto })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.update(id, dto);
    return this.toResponse(user);
  }

  private toResponse(user: User) {
    return {
      id: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role?.name ?? null,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
