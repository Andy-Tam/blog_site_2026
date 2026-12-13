import { Controller, Get, Header } from '@nestjs/common';
import { SitemapService } from './sitemap.service.js';

@Controller()
export class SitemapController {
  constructor(private readonly sitemapService: SitemapService) {}

  /**
   * Served by the API; in production proxy it at the site root
   * (https://<site>/sitemap.xml) — see DEPLOYMENT.md / _redirects.
   */
  @Get('sitemap.xml')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=3600')
  getSitemap(): Promise<string> {
    return this.sitemapService.buildSitemap();
  }
}
