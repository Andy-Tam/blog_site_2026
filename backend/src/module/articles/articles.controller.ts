import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ArticlesService } from './articles.service.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import { PublishStatus } from './entities/article.entity.js';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body() createArticleDto: CreateArticleDto,
    @Req() req: { user: { id: number; username: string } },
  ) {
    // return this.articlesService.create(req, createArticleDto);
    return this.articlesService.createArticle(req, createArticleDto);
  }

  @Get()
  async paginate(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.articlesService.paginate({
      relations: { createdByUser: true, category: true, tags: true },
      where: { isPublic: true, publishStatus: PublishStatus.PUBLISHED },
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 5,
      order: { updatedAt: 'DESC' },
      loadEagerRelations: false,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async paginateMyArticles(
    @Req() req: { user: { id: number; username: string } },
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.articlesService.paginate({
      // select: { createdByUser: { id: true, displayName: true } },
      where: { createdBy: req.user.id },
      relations: { createdByUser: true, category: true, tags: true },
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 5,
      order: { updatedAt: 'DESC' },
      loadEagerRelations: false,
    });
  }
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.articlesService.findOne({
      select: { createdByUser: { id: true, displayName: true } },
      relations: { createdByUser: true, category: true, tags: true },
      where: { slug },
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateArticleDto: UpdateArticleDto,
    @Req() req: { user: { id: number; username: string } },
  ) {
    return this.articlesService.update(req, +id, updateArticleDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Req() req: { user: { id: number; username: string } },
  ) {
    return this.articlesService.remove(req, +id);
  }
}
