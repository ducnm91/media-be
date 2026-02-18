import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Tag } from './tag.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

@ApiTags('tags')
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách tag (public)' })
  @ApiOkResponse({ description: 'Danh sách tag', type: [Tag] })
  findAll() {
    return this.tagsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết tag + danh sách phim gắn tag (public)' })
  @ApiOkResponse({ description: 'Tag + movies (nếu có)', type: Tag })
  findOne(@Param('id') id: string) {
    return this.tagsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('tags:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tạo tag' })
  @ApiCreatedResponse({ description: 'Tag đã tạo', type: Tag })
  create(@Body() dto: CreateTagDto) {
    return this.tagsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('tags:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật tag' })
  @ApiOkResponse({ description: 'Tag đã cập nhật', type: Tag })
  update(@Param('id') id: string, @Body() dto: UpdateTagDto) {
    return this.tagsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('tags:write')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa tag' })
  remove(@Param('id') id: string) {
    return this.tagsService.remove(id);
  }
}
