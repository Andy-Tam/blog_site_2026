import { Test, TestingModule } from '@nestjs/testing';
import { ArticlesController } from './articles.controller.js';
import { ArticlesService } from './articles.service.js';

describe('ArticlesController', () => {
  let controller: ArticlesController;
  const findOneBySlugForViewer = vi.fn();
  const update = vi.fn();
  const remove = vi.fn();

  beforeEach(async () => {
    findOneBySlugForViewer.mockReset();
    update.mockReset();
    remove.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ArticlesController],
      providers: [
        {
          provide: ArticlesService,
          useValue: { findOneBySlugForViewer, update, remove },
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

  it('passes the authenticated user to update for the ownership check', async () => {
    const req = { user: { id: 7, username: 'author' } };
    update.mockResolvedValue({ id: 10 });

    await controller.update('10', { title: 'New' }, req);

    expect(update).toHaveBeenCalledWith(req, 10, { title: 'New' });
  });

  it('passes the authenticated user to remove for the ownership check', async () => {
    const req = { user: { id: 7, username: 'author' } };
    remove.mockResolvedValue(null);

    await controller.remove('10', req);

    expect(remove).toHaveBeenCalledWith(req, 10);
  });
});

