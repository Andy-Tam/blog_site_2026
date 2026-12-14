import { DataSource, DataSourceOptions } from 'typeorm';
import env from '../library/env.js';
import { Article } from '../module/articles/entities/article.entity.js';
import { User } from '../module/users/entities/user.entity.js';
import { Category } from '../module/category/entities/category.entity.js';
import { Tag } from '../module/tags/entities/tag.entity.js';
import { InitialSchema20261214000000 } from './migrations/20261214000000-InitialSchema.js';

// Single source of truth for the TypeORM connection, shared by the Nest
// app (app.module.ts), the migration CLI and the category seed script.
//
// synchronize defaults to ON in development and OFF in production
// (override with DB_SYNCHRONIZE=true/false). Production schema changes
// go through migrations: `npm run migration:run` after building.
export const dataSourceOptions: DataSourceOptions = {
  type: (env.DB_TYPE as never) || 'postgres',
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
  entities: [Article, User, Category, Tag],
  migrations: [InitialSchema20261214000000],
  synchronize: env.DB_SYNCHRONIZE,
  migrationsRun: false,
};

// Default export for the TypeORM CLI:
//   typeorm migration:run -d dist/database/data-source.js
export default new DataSource(dataSourceOptions);
