import { Injectable } from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Article } from './entities/article.entity.js';
import { DataSource, Repository } from 'typeorm';
import { BaseService } from './base/base.service.js';

const entity = Article;
@Injectable()
export class ArticlesService extends BaseService<Article> {
  constructor(dataSource: DataSource) {
    super(dataSource, Article);
  }
  // constructor(
  //   @InjectRepository(Article)
  //   private readonly articleRepository: Repository<Article>,
  // ) {}

  // create(createArticleDto: CreateArticleDto) {
  //   return 'This action adds a new article';
  // }

  // async findAll() {
  //   const result = await entity.find()
  //   return `This action returns all articles: ${JSON.stringify(result)}`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} article`;
  // }

  update(id: number, updateArticleDto: UpdateArticleDto) {
    return `This action updates a #${id} article`;
  }

  remove(id: number) {
    return `This action removes a #${id} article`;
  }
}
