import { Injectable } from '@nestjs/common';
import {
  DataSource,
  DeepPartial,
  FindOptionsWhere,
  ILike,
  IsNull,
  Not,
} from 'typeorm';
import { Tag } from './entities/tag.entity.js';
import { BaseService } from '../base/base.service.js';
import { NormalBaseService } from '../base/normal-base.service.js';

@Injectable()
export class TagsService extends NormalBaseService<Tag> {
  constructor(dataSource: DataSource) {
    super(dataSource, Tag);
  }

  findAllTags(query: { name: string; limit: number }) {
    const whereClause: FindOptionsWhere<Tag> = {
      id: Not(IsNull()),
    };
    if (!!query.name) whereClause.name = ILike(`%${query.name}%`);
    return super.findAll({
      where: whereClause,
      order: { name: 'ASC' },
      take: query.limit,
    });
  }

  async create(
    req: { user: { id: number; username: string } },
    dto: DeepPartial<Tag>,
  ) {
    const name = dto.name?.trim().toLowerCase();
    if (!name) {
      // Only `name` is writable; never pass the raw dto through, or a
      // client could inject id / audit fields (no ValidationPipe).
      return super.create(req, { name: dto.name });
    }
    const existing = await super.findOne({ where: { name } });
    if (existing) {
      return existing;
    }
    return super.create(req, { name });
  }
}

