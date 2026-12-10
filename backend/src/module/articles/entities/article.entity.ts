import {
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../library/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Category } from '../../category/entities/category.entity.js';

export enum PublishStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

@Entity('articles')
export class Article extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ unique: true })
  slug: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdByUser: User;

  @Column({
    name: 'publish_status',
    type: 'text',
    default: PublishStatus.DRAFT,
  })
  publishStatus: PublishStatus;

  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic: boolean;

  @Column({ name: 'category_id', nullable: true })
  categoryId: number;

  @ManyToOne(() => Category, (cat) => cat.articles, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: Category;
}
