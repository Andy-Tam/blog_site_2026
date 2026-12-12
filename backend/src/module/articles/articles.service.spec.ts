import { NotFoundException } from '@nestjs/common';
import { ArticlesService } from './articles.service.js';
import { PublishStatus } from './entities/article.entity.js';

describe('ArticlesService.findOneBySlugForViewer', () => {
  const authorId = 1;
  const otherUserId = 2;

  function makeService(article: Record<string, unknown> | null) {
    const repository = {
      findOne: vi.fn().mockResolvedValue(article),
    };
    const dataSource = {
      getRepository: vi.fn().mockReturnValue(repository),
    };
    const service = new ArticlesService(dataSource as never);
    return { service, repository };
  }

  function makeArticle(overrides: Record<string, unknown> = {}) {
    return {
      id: 10,
      title: 'Test article',
      slug: 'test-article',
      createdBy: authorId,
      isPublic: true,
      publishStatus: PublishStatus.PUBLISHED,
      ...overrides,
    };
  }

  it('allows anonymous readers to view a published public article', async () => {
    const article = makeArticle();
    const { service } = makeService(article);

    await expect(
      service.findOneBySlugForViewer('test-article'),
    ).resolves.toBe(article);
  });

  it('allows other logged-in users to view a published public article', async () => {
    const article = makeArticle();
    const { service } = makeService(article);

    await expect(
      service.findOneBySlugForViewer('test-article', otherUserId),
    ).resolves.toBe(article);
  });

  it('returns 404 for a draft viewed anonymously', async () => {
    const { service } = makeService(
      makeArticle({ publishStatus: PublishStatus.DRAFT }),
    );

    await expect(
      service.findOneBySlugForViewer('test-article'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns 404 for a draft viewed by another user', async () => {
    const { service } = makeService(
      makeArticle({ publishStatus: PublishStatus.DRAFT }),
    );

    await expect(
      service.findOneBySlugForViewer('test-article', otherUserId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('allows the author to view their own draft', async () => {
    const article = makeArticle({ publishStatus: PublishStatus.DRAFT });
    const { service } = makeService(article);

    await expect(
      service.findOneBySlugForViewer('test-article', authorId),
    ).resolves.toBe(article);
  });

  it('returns 404 for a private published article viewed by others', async () => {
    const { service } = makeService(makeArticle({ isPublic: false }));

    await expect(
      service.findOneBySlugForViewer('test-article'),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      service.findOneBySlugForViewer('test-article', otherUserId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('allows the author to view their own private published article', async () => {
    const article = makeArticle({ isPublic: false });
    const { service } = makeService(article);

    await expect(
      service.findOneBySlugForViewer('test-article', authorId),
    ).resolves.toBe(article);
  });

  it('returns 404 when the article does not exist (or is soft-deleted)', async () => {
    const { service, repository } = makeService(null);

    await expect(
      service.findOneBySlugForViewer('missing', authorId),
    ).rejects.toBeInstanceOf(NotFoundException);
    // BaseService.findOne always excludes soft-deleted rows.
    expect(repository.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ slug: 'missing' }),
      }),
    );
  });
});
