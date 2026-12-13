import { IsNull } from 'typeorm';
import { PublishStatus } from '../articles/entities/article.entity.js';
import { SitemapService } from './sitemap.service.js';
import { SitemapController } from './sitemap.controller.js';

function makeService(articles: unknown[]) {
  const repository = {
    find: vi.fn().mockResolvedValue(articles),
  };
  const dataSource = {
    getRepository: vi.fn().mockReturnValue(repository),
  };
  const service = new SitemapService(dataSource as never);
  return { service, repository };
}

describe('SitemapService.buildSitemap', () => {
  it('only queries published, public, non-deleted articles', async () => {
    const { service, repository } = makeService([]);

    await service.buildSitemap('https://blog.example.com');

    expect(repository.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          isPublic: true,
          publishStatus: PublishStatus.PUBLISHED,
          deletedAt: IsNull(),
        },
      }),
    );
  });

  it('lists static pages and articles with absolute URLs and lastmod', async () => {
    const { service } = makeService([
      { slug: 'hello-world', updatedAt: new Date('2026-12-01T00:00:00Z') },
    ]);

    const xml = await service.buildSitemap('https://blog.example.com/');

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<loc>https://blog.example.com/</loc>');
    expect(xml).toContain('<loc>https://blog.example.com/articles</loc>');
    expect(xml).toContain('<loc>https://blog.example.com/about</loc>');
    expect(xml).toContain(
      '<loc>https://blog.example.com/articles/hello-world</loc>',
    );
    expect(xml).toContain('<lastmod>2026-12-01T00:00:00.000Z</lastmod>');
    expect(xml).not.toContain('/auth/');
    expect(xml).not.toContain('/articles/my');
  });

  it('URL-encodes slugs and escapes XML', async () => {
    const { service } = makeService([
      { slug: 'a&b c', updatedAt: null },
    ]);

    const xml = await service.buildSitemap('https://blog.example.com');

    expect(xml).toContain('/articles/a%26b%20c');
    expect(xml).not.toContain('a&b');
  });
});

describe('SitemapController', () => {
  it('returns the generated sitemap', async () => {
    const sitemapService = {
      buildSitemap: vi.fn().mockResolvedValue('<urlset/>'),
    };
    const controller = new SitemapController(sitemapService as never);

    await expect(controller.getSitemap()).resolves.toBe('<urlset/>');
    expect(sitemapService.buildSitemap).toHaveBeenCalledOnce();
  });
});
