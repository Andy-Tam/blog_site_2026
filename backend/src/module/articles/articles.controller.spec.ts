import { Test, TestingModule } from '@nestjs/testing';
import { ArticlesController } from './articles.controller.js';
import { ArticlesService } from './articles.service.js';

describe('ArticlesController', () => {
  let controller: ArticlesController;
  const findOneBySlugForViewer = vi.fn();

  beforeEach(async () => {
    findOneBySlugForViewer.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ArticlesController],
      providers: [
        {
          provide: ArticlesService,
          useValue: { findOneBySlugForViewer },
        },
      ],
    }).compile();

    controller = module.get<ArticlesController>(ArticlesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes the logged-in viewer id to the visibility check', async () => {
    findOneBySlugForViewer.mockResolvedValue({ slug: 'hello' });

    await controller.findOne('hello', {
      user: { id: 7, username: 'author' },
    });

    expect(findOneBySlugForViewer).toHaveBeenCalledWith('hello', 7);
  });

  it('passes undefined for anonymous readers', async () => {
    findOneBySlugForViewer.mockResolvedValue({ slug: 'hello' });

    await controller.findOne('hello', {});

    expect(findOneBySlugForViewer).toHaveBeenCalledWith('hello', undefined);
  });
});
