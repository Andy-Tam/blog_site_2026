import { BaseEntity, DataSource, DeepPartial, EntityTarget } from 'typeorm';

export abstract class BaseService<T extends BaseEntity> {
  // const entity = T
  constructor(
    protected readonly dataSource: DataSource,
    protected readonly entityTarget: EntityTarget<T>,
  ) {}

  protected get repository() {
    return this.dataSource.getRepository(this.entityTarget);
  }

  async findAll() {
    return this.repository.find();
  }

  async findOne(id: number) {
    return this.repository.findOne({ where: { id } as any });
  }

  async create(dto: DeepPartial<T>) {
    const payload = this.repository.create(dto);
    return this.repository.save(payload);
  }
}
