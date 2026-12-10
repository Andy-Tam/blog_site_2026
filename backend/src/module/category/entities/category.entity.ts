import {
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../../library/base.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Article } from '../../articles/entities/article.entity.js';

@Entity('category')
export class Category extends BaseEntity {
  @Column({ name: 'name' })
  name: string;

  @OneToMany(() => Article, (article) => article.category)
  articles: Article[];
}
