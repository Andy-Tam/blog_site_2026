import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesModule } from './module/articles/articles.module.js';
import { AuthModule } from './module/auth/auth.module.js';
import { CategoriesModule } from './module/category/categories.module.js';
import { TagsModule } from './module/tags/tags.module.js';
import { SitemapModule } from './module/sitemap/sitemap.module.js';
import { dataSourceOptions } from './database/data-source.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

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

    // Connection options live in database/data-source.ts (shared with
    // the migration CLI and seed script). synchronize is development-
    // only by default; production uses migrations.
    TypeOrmModule.forRoot(dataSourceOptions),

    ArticlesModule, AuthModule, CategoriesModule, TagsModule, SitemapModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
