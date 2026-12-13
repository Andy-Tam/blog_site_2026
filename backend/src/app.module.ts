import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import env from './library/env.js';
import { DatabaseType } from 'typeorm';
import { ArticlesModule } from './module/articles/articles.module.js';
import { Article } from './module/articles/entities/article.entity.js';
import { AuthModule } from './module/auth/auth.module.js';
import { User } from './module/users/entities/user.entity.js';
import { Category } from './module/category/entities/category.entity.js';
import { CategoriesModule } from './module/category/categories.module.js';
import { Tag } from './module/tags/entities/tag.entity.js';
import { TagsModule } from './module/tags/tags.module.js';
import { SitemapModule } from './module/sitemap/sitemap.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

const entities = [Article, User, Category, Tag]

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),

    TypeOrmModule.forRoot({
      type: (env.DB_TYPE as any) || 'postgres',
      // Prefer a managed-Postgres connection string when provided.
      ...(env.DATABASE_URL
        ? { url: env.DATABASE_URL }
        : {
            host: env.DB_HOST,
            port: env.DB_PORT,
            username: env.DB_USER,
            password: env.DB_PASSWORD,
            database: env.DB_DATABASE,
          }),
      ...(env.DB_SSL ? { ssl: { rejectUnauthorized: false } } : {}),
      // autoLoadEntities:true,
      entities,
      // WARNING: synchronize auto-alters the schema on boot. It is kept
      // for now (existing behaviour) but must be replaced with TypeORM
      // migrations before relying on production data — see DEPLOYMENT.md.
      synchronize: true,
    }),

    ArticlesModule, AuthModule, CategoriesModule, TagsModule, SitemapModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
