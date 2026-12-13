import { NotFoundException } from '@nestjs/common';
import { ArticlesService } from './articles.service.js';
import { PublishStatus } from './entities/article.entity.js';

describe('ArticlesService.findOneBySlugForViewer', () => {
  const authorId = 1;
  const otherUserId = 2;

  function makeService(article: Record<string, unknown> | null) {
    const repository = {
      findOne: vi.fn().mockResolvedValue(article),
      create: vi.fn((payload: Record<string, unknown>) => payload),
      save: vi
        .fn()
        .mockImplementation((payload: Record<string, unknown>) =>
          Promise.resolve({ id: 10, ...payload }),
        ),
      update: vi.fn().mockResolvedValue({ affected: 1 }),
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

describe('ArticlesService ownership checks (update/remove/create)', () => {
  const authorId = 1;
  const otherUserId = 2;
  const authorReq = { user: { id: authorId, username: 'author' } };
  const otherReq = { user: { id: otherUserId, username: 'other' } };

  function makeService(article: Record<string, unknown> | null) {
    const repository = {
      findOne: vi.fn().mockResolvedValue(article),
      create: vi.fn((payload: Record<string, unknown>) => payload),
      save: vi
        .fn()
        .mockImplementation((payload: Record<string, unknown>) =>
          Promise.resolve({ id: 10, ...payload }),
        ),
      update: vi.fn().mockResolvedValue({ affected: 1 }),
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
      title: 'Original title',
      slug: 'test-article',
      content: '<p>hi</p>',
      createdBy: authorId,
      isPublic: false,
      publishStatus: PublishStatus.DRAFT,
      tags: [],
      updatedBy: undefined as number | undefined,
      ...overrides,
    };
  }

  it('allows the author to update their own article', async () => {
    const article = makeArticle();
    const { service, repository } = makeService(article);

    await service.update(authorReq, 10, { title: 'New title' });

    expect(article.title).toBe('New title');
    expect(article.updatedBy).toBe(authorId);
    expect(repository.save).toHaveBeenCalled();
  });

  it('returns 404 when another user tries to update, leaving it unchanged', async () => {
    const article = makeArticle();
    const { service, repository } = makeService(article);

    await expect(
      service.update(otherReq, 10, { title: 'Hijacked' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(article.title).toBe('Original title');
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('returns 404 when updating a non-existent / soft-deleted article', async () => {
    const { service, repository } = makeService(null);

    await expect(
      service.update(authorReq, 999, { title: 'New title' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('ignores client-supplied createdBy/id on update', async () => {
    const article = makeArticle();
    const { service } = makeService(article);

    await service.update(authorReq, 10, {
      title: 'New title',
      createdBy: otherUserId,
      id: 999,
    } as never);

    expect(article.createdBy).toBe(authorId);
    expect(article.id).toBe(10);
  });

  it('allows the author to delete their own article', async () => {
    const { service, repository } = makeService(makeArticle());

    await service.remove(authorReq, 10);

    expect(repository.update).toHaveBeenCalledWith(
      10,
      expect.objectContaining({ deletedBy: authorId }),
    );
  });

  it('returns 404 when another user tries to delete', async () => {
    const { service, repository } = makeService(makeArticle());

    await expect(service.remove(otherReq, 10)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('returns 404 when deleting a non-existent / soft-deleted article', async () => {
    const { service, repository } = makeService(null);

    await expect(service.remove(authorReq, 999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('takes the author from the token on create, ignoring body createdBy', async () => {
    const { service, repository } = makeService(makeArticle());

    await service.createArticle(authorReq, {
      title: 'T',
      slug: 't',
      content: '<p>x</p>',
      createdBy: otherUserId,
      id: 999,
    } as never);

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ createdBy: authorId, updatedBy: authorId }),
    );
    expect(repository.create).not.toHaveBeenCalledWith(
      expect.objectContaining({ id: 999 }),
    );
  });
});
