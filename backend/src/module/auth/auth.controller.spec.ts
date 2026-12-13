import { Test, TestingModule } from '@nestjs/testing';
import { HttpAdapterHost } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  AUTH_COOKIE_MAX_AGE_MS,
  AUTH_SESSION_TTL_SECONDS,
} from './auth.constants.js';

describe('AuthController session cookie', () => {
  let controller: AuthController;
  const login = vi.fn();
  const setCookie = vi.fn();
  const clearCookie = vi.fn();

  beforeEach(async () => {
    login.mockReset();
    setCookie.mockReset();
    clearCookie.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: { login } },
        {
          provide: HttpAdapterHost,
          useValue: { httpAdapter: { setCookie, clearCookie } },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('sets the login cookie with maxAge in milliseconds (1 hour)', async () => {
    login.mockResolvedValue({
      status: 'success',
      accessToken: 'token',
      user: { id: 1 },
    });
    const res = {} as Response;

    await controller.login({ username: 'tam', password: 'secret' }, res);

    expect(setCookie).toHaveBeenCalledWith(
      res,
      ACCESS_TOKEN_COOKIE_NAME,
      'token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 1000,
      }),
    );
    expect(AUTH_COOKIE_MAX_AGE_MS).toBe(AUTH_SESSION_TTL_SECONDS * 1000);
  });

  it('clears the cookie on logout with matching attributes', () => {
    const res = {} as Response;

    controller.logout(res);

    expect(clearCookie).toHaveBeenCalledWith(
      res,
      ACCESS_TOKEN_COOKIE_NAME,
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      }),
    );
  });

  it('signs JWTs that expire after the same session lifetime', () => {
    const jwtService = new JwtService({
      secret: 'test-secret',
      signOptions: { expiresIn: AUTH_SESSION_TTL_SECONDS },
    });
    const token = jwtService.sign({ id: 1 });
    const payload = jwtService.decode(token) as { iat: number; exp: number };

    expect(payload.exp - payload.iat).toBe(60 * 60);
  });
});
