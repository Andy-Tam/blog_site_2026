import { Injectable } from '@nestjs/common';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { Article } from './entities/article.entity.js';
import { DataSource } from 'typeorm';
import { BaseService } from '../base/base.service.js';

@Injectable()
export class ArticlesService extends BaseService<Article> {
  constructor(dataSource: DataSource) {
    super(dataSource, Article);
  }

  update(req: { user: { id: number; username: string }}, id: number, updateArticleDto: UpdateArticleDto) {
    return super.update(req, id, updateArticleDto);
  }

  remove(req: { user: { id: number; username: string }}, id: number) {
    return super.trash(req, id);
  }
}
