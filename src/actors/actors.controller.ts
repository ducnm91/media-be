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
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/user.entity';

@ApiTags('actors')
@Controller('actors')
export class ActorsController {
  constructor(private readonly actorsService: ActorsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách diễn viên (public)' })
  @ApiOkResponse({ description: 'Danh sách diễn viên', type: [Actor] })
  findAll() {
    return this.actorsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết diễn viên + danh sách phim đã tham gia (public)' })
  @ApiOkResponse({ description: 'Diễn viên + movies (nếu có)', type: Actor })
  findOne(@Param('id') id: string) {
    return this.actorsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tạo diễn viên (chỉ admin)' })
  @ApiCreatedResponse({ description: 'Diễn viên đã tạo', type: Actor })
  create(@Body() dto: CreateActorDto) {
    return this.actorsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật diễn viên (chỉ admin)' })
  @ApiOkResponse({ description: 'Diễn viên đã cập nhật', type: Actor })
  update(@Param('id') id: string, @Body() dto: UpdateActorDto) {
    return this.actorsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa diễn viên (chỉ admin)' })
  remove(@Param('id') id: string) {
    return this.actorsService.remove(id);
  }
}
