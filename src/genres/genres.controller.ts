import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { GenresService } from './genres.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';
import { Genre } from './genre.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

@ApiTags('genres')
@Controller('genres')
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách thể loại (public)' })
  @ApiOkResponse({ description: 'Danh sách thể loại' })
  findAll() {
    return this.genresService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết thể loại (public)' })
  @ApiOkResponse({ description: 'Thể loại' })
  findOne(@Param('id') id: string) {
    return this.genresService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('genres:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tạo thể loại' })
  @ApiCreatedResponse({ description: 'Thể loại đã tạo', type: Genre })
  create(@Body() dto: CreateGenreDto) {
    return this.genresService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('genres:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật thể loại' })
  @ApiOkResponse({ description: 'Thể loại đã cập nhật', type: Genre })
  update(@Param('id') id: string, @Body() dto: UpdateGenreDto) {
    return this.genresService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('genres:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa thể loại' })
  remove(@Param('id') id: string) {
    return this.genresService.remove(id);
  }
}
