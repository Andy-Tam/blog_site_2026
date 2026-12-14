import dataSource from './data-source.js';
import { CATEGORY_SEED_NAMES } from './category-seed.config.js';
import { Category } from '../module/category/entities/category.entity.js';

// Idempotent category seed: inserts any missing names from
// category-seed.config.ts and leaves existing rows untouched.
// category.name has no unique constraint, so existence is checked
// explicitly before every insert; running this twice is safe.
//
// Usage (after `npm run build`):  npm run seed:categories
async function seedCategories(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(Category);
    for (const name of CATEGORY_SEED_NAMES) {
      const existing = await repository.findOne({ where: { name } });
      if (existing) {
        console.log(`category exists, skipped: ${name}`);
        continue;
      }
      await repository.save(
        repository.create({
          name,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      );
      console.log(`category created: ${name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

seedCategories().catch((error: unknown) => {
  console.error('Category seed failed:', error);
  process.exitCode = 1;
});
