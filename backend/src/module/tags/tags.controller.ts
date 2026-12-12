import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TagsService } from './tags.service.js';
import { CreateTagDto } from './dto/create-tag.dto.js';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';

@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  findAll(@Query() query: { name: string, limit:number }) {
    return this.tagsService.findAllTags(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tagsService.findOne({ where: { id: +id } });
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body() createTagDto: CreateTagDto,
    @Req() req: { user: { id: number; username: string } },
  ) {
    return this.tagsService.create(req, createTagDto);
  }
}
