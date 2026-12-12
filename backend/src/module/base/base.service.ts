import {
  // BaseEntity,
  DataSource,
  DeepPartial,
  EntityTarget,
  FindManyOptions,
  FindOptionsWhere,
  IsNull,
  ObjectLiteral,
  FindOptionsOrder,
  FindOptionsSelect,
  FindOneOptions,
} from 'typeorm';
import { BaseEntity } from '../../library/base.entity.js';

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginateOptions<
  T extends ObjectLiteral,
> extends PaginationQuery {
  select?: FindOptionsSelect<T>;
  where?: FindOptionsWhere<T> | FindOptionsWhere<T>[];
  order?: FindOptionsOrder<T>;
  relations?: FindManyOptions<T>['relations'];
  withDeleted?: boolean;
  loadEagerRelations?: boolean;
}

export abstract class BaseService<T extends BaseEntity> {
  constructor(
    protected readonly dataSource: DataSource,
    protected readonly entityTarget: EntityTarget<T>,
  ) {}

  protected get repository() {
    return this.dataSource.getRepository(this.entityTarget);
  }

  async findAll(findManyOptions?: FindManyOptions) {
    return this.repository.find({
      ...findManyOptions,
      where: { ...findManyOptions?.where, deletedAt: IsNull() } as any,
    });
  }

  async findOne(findManyOptions?: FindManyOptions) {
    return this.repository.findOne({
      ...findManyOptions,
      where: { ...findManyOptions?.where, deletedAt: IsNull() } as any,
    });
  }

  async create(
    req: { user: { id: number; username: string } },
    dto: DeepPartial<T>,
  ) {
    // Audit fields come after the dto spread so client-supplied
    // createdBy / updatedBy / timestamps cannot override them.
    const payload = this.repository.create({
      ...dto,
      createdAt: new Date(),
      createdBy: req?.user?.id ?? null,
      updatedAt: new Date(),
      updatedBy: req?.user?.id ?? null,
    });
    return this.repository.save(payload);
  }

  async update(
    req: { user: { id: number; username: string } },
    id: number,
    dto: DeepPartial<T>,
  ) {
    await this.repository.update(id, {
      ...dto,
      updatedAt: new Date(),
      updatedBy: req.user.id,
    } as any);
    return this.findOne({ where: { id } });
  }

  async trash(req: { user: { id: number; username: string } }, id: number) {
    await this.repository.update(id, {
      deletedAt: new Date(),
      deletedBy: req.user.id,
    } as any);
    return this.findOne({ where: { id } });
  }

  async paginate(options: PaginateOptions<T>) {
    const page = Math.max(1, Number(options?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      select: options.select,
      where: { ...options.where, deletedAt: IsNull() } as FindOptionsWhere<T>,
      order: options.order,
      relations: options.relations,
      loadEagerRelations: options.loadEagerRelations,
      withDeleted: options.withDeleted,
      skip,
      take: limit,
    });

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return { data, total, page, totalPages, limit };
  }
}

