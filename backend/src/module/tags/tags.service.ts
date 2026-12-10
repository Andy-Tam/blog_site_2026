import { Injectable } from '@nestjs/common';
import { DataSource, DeepPartial } from 'typeorm';
import { Tag } from './entities/tag.entity.js';
import { BaseService } from '../base/base.service.js';

@Injectable()
export class TagsService extends BaseService<Tag> {
  constructor(dataSource: DataSource) {
    super(dataSource, Tag);
  }

  findAll() {
    return super.findAll({ order: { name: 'ASC' } });
  }

  async create(
    req: { user: { id: number; username: string } },
    dto: DeepPartial<Tag>,
  ) {
    const name = dto.name?.trim();
    if (!name) {
      return super.create(req, dto);
    }
    const existing = await this.repository.findOne({ where: { name } });
    if (existing) {
      return existing;
    }
    return super.create(req, { ...dto, name });
  }
}
