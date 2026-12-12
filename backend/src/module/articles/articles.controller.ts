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
import { OptionalJwtAuthGuard } from '../../auth/optional-jwt-auth.guard.js';
import { FindOptionsWhere, ILike } from 'typeorm';
import { Article, PublishStatus } from './entities/article.entity.js';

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
  async paginate(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('tagId') tagId?: string,
  ) {
    const where: FindOptionsWhere<Article> = {
      isPublic: true,
      publishStatus: PublishStatus.PUBLISHED,
    };

    const keyword = search?.trim();
    if (keyword) {
      // Escape LIKE wildcards so % / _ in the keyword match literally.
      const escaped = keyword.replace(/[\\%_]/g, (ch) => `\\${ch}`);
      where.title = ILike(`%${escaped}%`);
    }

    const parsedCategoryId = categoryId ? parseInt(categoryId, 10) : NaN;
    if (Number.isInteger(parsedCategoryId) && parsedCategoryId > 0) {
      where.categoryId = parsedCategoryId;
    }

    const parsedTagId = tagId ? parseInt(tagId, 10) : NaN;
    if (Number.isInteger(parsedTagId) && parsedTagId > 0) {
      where.tags = { id: parsedTagId };
    }

    return this.articlesService.paginate({
      relations: { createdByUser: true, category: true, tags: true },
      where,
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
    console.log("req: ", req)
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
  // Optional auth: anonymous readers can view published public articles,
  // while the author (when logged in) can also preview drafts / private
  // articles. Visibility is enforced in the service (404 for others).
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':slug')
  findOne(
    @Param('slug') slug: string,
    @Req() req: { user?: { id: number; username: string } },
  ) {
    return this.articlesService.findOneBySlugForViewer(slug, req.user?.id);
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
