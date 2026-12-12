import {
  BaseEntity,
  Column,
  Entity,
  Index,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
// import { BaseEntity } from '../../../library/base.entity.js';
import { Article } from '../../articles/entities/article.entity.js';

@Entity('tags')
export class Tag extends BaseEntity {
  @PrimaryGeneratedColumn()
  @Index({ unique: true })
  id: number;

  @Column({ unique: true, length: 50, nullable: true })
  name: string;

  @ManyToMany(() => Article, (article) => article.tags)
  articles: Article[];
}
