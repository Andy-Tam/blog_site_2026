import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Category } from './entities/category.entity.js';
import { BaseService } from '../base/base.service.js';

@Injectable()
export class CategoriesService extends BaseService<Category> {
  constructor(dataSource: DataSource) {
    super(dataSource, Category);
  }

  findAll() {
    return super.findAll({ order: { name: 'ASC' } });
  }
}
