import * as bcrypt from 'bcrypt';
import { ForbiddenException } from '@nestjs/common';
import { AuthService } from './auth.service.js';

describe('AuthService first-account registration', () => {
  const usersService = {
    countAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
  };
  const jwtService = { sign: vi.fn(() => 'signed-token') };
  const service = new AuthService(usersService as never, jwtService as never);
  const dto = {
    username: 'Author',
    password: 'secret-password',
    displayName: 'ANTRATA',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    jwtService.sign.mockReturnValue('signed-token');
  });

  it('allows registering the first account when the users table is empty', async () => {
    usersService.countAll.mockResolvedValue(0);
    usersService.findOne.mockResolvedValue(null);
    usersService.create.mockImplementation(
      async (_req: unknown, data: Record<string, unknown>) => ({
        id: 1,
        ...data,
      }),
    );

    const result = await service.register({}, dto);

    expect(result).toEqual({
      id: 1,
      username: 'author',
      displayName: 'ANTRATA',
    });
    expect(usersService.create).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ username: 'author' }),
    );
    // The stored password must be a bcrypt hash, never the plaintext.
    const saved = usersService.create.mock.calls[0][1] as {
      password: string;
    };
    expect(saved.password).not.toBe(dto.password);
    await expect(bcrypt.compare(dto.password, saved.password)).resolves.toBe(
      true,
    );
  });

  it('rejects registration with 403 once any user exists', async () => {
    usersService.countAll.mockResolvedValue(1);

    await expect(service.register({}, dto)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(usersService.create).not.toHaveBeenCalled();
  });

  it('login still works for the existing author account', async () => {
    const passwordHash = await bcrypt.hash(dto.password, 4);
    usersService.findOne.mockResolvedValue({
      id: 1,
      username: 'author',
      displayName: 'ANTRATA',
      password: passwordHash,
    });

    const result = await service.login({
      username: 'author',
      password: dto.password,
    });

    expect(result.accessToken).toBe('signed-token');
    expect(result.user).toEqual({
      id: 1,
      username: 'author',
      displayName: 'ANTRATA',
    });
  });
});
