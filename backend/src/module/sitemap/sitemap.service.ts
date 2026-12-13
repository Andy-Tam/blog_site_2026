import { Injectable } from '@nestjs/common';
import { DataSource, IsNull } from 'typeorm';
import { Article, PublishStatus } from '../articles/entities/article.entity.js';
import env from '../../library/env.js';

interface SitemapEntry {
  path: string;
  lastmod?: Date;
  changefreq: string;
  priority: string;
}

const STATIC_PAGES: SitemapEntry[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/articles', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.5' },
  { path: '/contact', changefreq: 'monthly', priority: '0.4' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
];

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Builds sitemap.xml for search engines. Only published AND public,
 * non-deleted articles are listed — the same visibility rule as the
 * public article list, so drafts/private articles never leak here.
 */
@Injectable()
export class SitemapService {
  constructor(private readonly dataSource: DataSource) {}

  async buildSitemap(siteUrl: string = env.SITE_URL): Promise<string> {
    const base = siteUrl.replace(/\/+$/, '');
    const articles = await this.dataSource.getRepository(Article).find({
      select: { slug: true, updatedAt: true },
      where: {
        isPublic: true,
        publishStatus: PublishStatus.PUBLISHED,
        deletedAt: IsNull(),
      },
      order: { updatedAt: 'DESC' },
    });

    const entries: SitemapEntry[] = [
      ...STATIC_PAGES,
      ...articles.map((article) => ({
        path: `/articles/${encodeURIComponent(article.slug)}`,
        lastmod: article.updatedAt ?? undefined,
        changefreq: 'weekly',
        priority: '0.8',
      })),
    ];

    const urls = entries
      .map((entry) => {
        const lastmod = entry.lastmod
          ? `\n    <lastmod>${new Date(entry.lastmod).toISOString()}</lastmod>`
          : '';
        return `  <url>
    <loc>${escapeXml(`${base}${entry.path}`)}</loc>${lastmod}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
      })
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  }
}
