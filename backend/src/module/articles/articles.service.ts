import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { Article, PublishStatus } from './entities/article.entity.js';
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

  /**
   * Fetch one article by slug, enforcing visibility:
   * - published + public articles are readable by anyone;
   * - drafts and non-public articles are only readable by their author;
   * - everyone else (anonymous or another user) gets a 404, so the
   *   existence of an unpublished article is not leaked.
   * Soft-deleted articles are excluded by BaseService.findOne.
   */
  async findOneBySlugForViewer(slug: string, viewerId?: number) {
    const article = await this.findOne({
      select: { createdByUser: { id: true, displayName: true } },
      relations: { createdByUser: true, category: true, tags: true },
      where: { slug },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const isPubliclyVisible =
      article.isPublic &&
      article.publishStatus === PublishStatus.PUBLISHED;
    const isAuthor =
      viewerId !== undefined && article.createdBy === viewerId;

    if (!isPubliclyVisible && !isAuthor) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  async createArticle(
    req: { user: { id: number; username: string } },
    createArticleDto: CreateArticleDto,
  ) {
    // Allowlist the writable fields: the author always comes from the
    // JWT (via BaseService.create), never from client-supplied fields
    // such as createdBy / id / deletedAt in the request body. (There is
    // no global ValidationPipe whitelist, so DTOs alone do not strip
    // extra properties.)
    const { title, slug, content, publishStatus, isPublic, categoryId, tagIds } =
      createArticleDto;
    const tags = await this.resolveTags(tagIds);
    const fields = { title, slug, content, publishStatus, isPublic, categoryId };
    // Omit undefined fields so entity/DB defaults still apply.
    const payload = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined),
    );
    const saved = await super.create(req, { ...payload, tags } as Article);
    return this.findOneWithRelations(saved.id);
  }

  /**
   * Load an article the given user is allowed to mutate. Only the author
   * may update/delete; a missing, soft-deleted, or someone else's article
   * all surface as 404 so existence is not leaked (same convention as
   * findOneBySlugForViewer). BaseService.findOne excludes soft-deleted.
   */
  private async findOwnedArticleOrThrow(id: number, userId: number) {
    const article = await this.findOne({
      where: { id },
      relations: { tags: true },
    });
    if (!article || article.createdBy !== userId) {
      throw new NotFoundException('Article not found');
    }
    return article;
  }

  async update(
    req: { user: { id: number; username: string } },
    id: number,
    updateArticleDto: UpdateArticleDto,
  ) {
    const article = await this.findOwnedArticleOrThrow(id, req.user.id);
    // Allowlist writable fields so a request body cannot reassign
    // createdBy / id / deletedAt etc. (no ValidationPipe whitelist).
    const { title, slug, content, publishStatus, isPublic, categoryId, tagIds } =
      updateArticleDto;
    const changes = { title, slug, content, publishStatus, isPublic, categoryId };
    for (const [key, value] of Object.entries(changes)) {
      if (value !== undefined) {
        (article as unknown as Record<string, unknown>)[key] = value;
      }
    }
    if (tagIds !== undefined) {
      article.tags = await this.resolveTags(tagIds);
    }
    article.updatedAt = new Date();
    article.updatedBy = req.user.id;
    const saved = await this.repository.save(article);
    return this.findOneWithRelations(saved.id);
  }

  async remove(
    req: { user: { id: number; username: string } },
    id: number,
  ) {
    await this.findOwnedArticleOrThrow(id, req.user.id);
    return super.trash(req, id);
  }
}

