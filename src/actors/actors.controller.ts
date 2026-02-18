import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { ActorsService } from './actors.service';
import { CreateActorDto } from './dto/create-actor.dto';
import { UpdateActorDto } from './dto/update-actor.dto';
import { Actor } from './actor.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';
import { User } from '../users/user.entity';
import type { UserWithPermissions } from '../users/user.entity';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('actors')
@Controller('actors')
export class ActorsController {
  constructor(private readonly actorsService: ActorsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Danh sách diễn viên (public)' })
  @ApiOkResponse({ description: 'Danh sách diễn viên', type: [Actor] })
  findAll(@CurrentUser() user?: UserWithPermissions) {
    const includeInactive = user?.permissionCodes?.includes('actors:read_inactive') ?? false;
    return this.actorsService.findAll(includeInactive);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết diễn viên + danh sách phim đã tham gia (public)' })
  @ApiOkResponse({ description: 'Diễn viên + movies (nếu có)', type: Actor })
  findOne(@Param('id') id: string) {
    return this.actorsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('actors:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tạo diễn viên' })
  @ApiCreatedResponse({ description: 'Diễn viên đã tạo', type: Actor })
  create(@Body() dto: CreateActorDto) {
    return this.actorsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('actors:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật diễn viên' })
  @ApiOkResponse({ description: 'Diễn viên đã cập nhật', type: Actor })
  update(@Param('id') id: string, @Body() dto: UpdateActorDto) {
    return this.actorsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('actors:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa diễn viên' })
  remove(@Param('id') id: string) {
    return this.actorsService.remove(id);
  }
}
