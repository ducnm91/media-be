import { Controller, Get, Patch, Put, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './user.entity';
import { User } from './user.entity';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách user (chỉ admin)' })
  @ApiOkResponse({ description: 'Danh sách user', type: [UserResponseDto] })
  async list() {
    const users = await this.usersService.findAll();
    return users.map((u) => this.toResponse(u));
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Chỉ cập nhật role (chỉ admin)' })
  @ApiOkResponse({ description: 'User sau khi cập nhật', type: UserResponseDto })
  async updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    const user = await this.usersService.updateRole(id, dto.role);
    return this.toResponse(user);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Cập nhật user: email, password, role (chỉ admin)' })
  @ApiOkResponse({ description: 'User sau khi cập nhật', type: UserResponseDto })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.update(id, dto);
    return this.toResponse(user);
  }

  private toResponse(user: User) {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
