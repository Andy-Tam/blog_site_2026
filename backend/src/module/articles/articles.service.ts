import { Injectable } from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { Article } from './entities/article.entity.js';
import { Tag } from '../tags/entities/tag.entity.js';
import { DataSource, In } from 'typeorm';
import { BaseService } from '../base/base.service.js';

@Injectable()
export class ArticlesService extends BaseService<Article> {
  constructor(dataSource: DataSource) {
    super(dataSource, Article);
  }

  private get tagRepository() {
    return this.dataSource.getRepository(Tag);
  }

  private async resolveTags(tagIds?: number[]) {
    if (!tagIds || tagIds.length === 0) {
      return [];
    }
    return this.tagRepository.findBy({
      id: In([...new Set(tagIds)]),
    });
  }

  private findOneWithRelations(id: number) {
    return this.findOne({
      where: { id },
      relations: { createdByUser: true, category: true, tags: true },
    });
  }

  async createArticle(
    req: { user: { id: number; username: string } },
    createArticleDto: CreateArticleDto,
  ) {
    const { tagIds, ...rest } = createArticleDto;
    const tags = await this.resolveTags(tagIds);
    const saved = await super.create(req, {
      ...rest,
      tags,
    } as Article);
    return this.findOneWithRelations(saved.id);
  }

  async update(
    req: { user: { id: number; username: string } },
    id: number,
    updateArticleDto: UpdateArticleDto,
  ) {
    const article = await this.findOne({
      where: { id },
      relations: { tags: true },
    });
    if (!article) {
      return this.findOne({ where: { id } });
    }
    const { tagIds, ...rest } = updateArticleDto;
    Object.assign(article, rest);
    if (tagIds !== undefined) {
      article.tags = await this.resolveTags(tagIds);
    }
    article.updatedAt = new Date();
    article.updatedBy = req.user.id;
    const saved = await this.repository.save(article);
    return this.findOneWithRelations(saved.id);
  }

  remove(req: { user: { id: number; username: string } }, id: number) {
    return super.trash(req, id);
  }
}
