import { Column, Entity, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../../library/base.entity.js';
import { Article } from '../../articles/entities/article.entity.js';

@Entity('tags')
export class Tag extends BaseEntity {
  @Column({ unique: true })
  name: string;

  @ManyToMany(() => Article, (article) => article.tags)
  articles: Article[];
}
