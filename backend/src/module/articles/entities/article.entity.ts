import { BaseEntity, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

// export class Article {}
@Entity('articles')
export class Article extends BaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ unique: true })
  slug: string;

  // 關鍵：允許為 null！如果是獨立文章，這欄就是 null
//   @Column({ nullable: true })
//   seriesId: number;

//   @ManyToOne(() => Series, (series) => series.articles, { nullable: true, onDelete: 'SET NULL' })
//   series: Series;

//   @Column({ nullable: true })
//   chapterOrder: number;

  @CreateDateColumn()
  createdAt: Date;
}