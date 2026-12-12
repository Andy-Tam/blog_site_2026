import {
  Controller,
  Post,
  Body,
  Req,
  Res,
  Get,
  createParamDecorator,
  ExecutionContext,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
// import { RegisterDto } from './dto/RegisteUserDto';
import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/RegisteUserDto.js';
import { HttpAdapterHost } from '@nestjs/core';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard.js';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  AUTH_COOKIE_MAX_AGE_MS,
} from './auth.constants.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly httpAdapterHost: HttpAdapterHost,
  ) {}

  @Post('login')
  async login(
    @Body() dto: { username: string; password: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const { status, accessToken, user } = await this.authService.login(dto);

    this.httpAdapterHost.httpAdapter.setCookie(
      res,
      ACCESS_TOKEN_COOKIE_NAME,
      accessToken,
      {
        ...this.authCookieOptions(),
        // Express cookie maxAge is in milliseconds (unlike JWT expiresIn,
        // which is in seconds) — both derive from AUTH_SESSION_TTL_SECONDS.
        maxAge: AUTH_COOKIE_MAX_AGE_MS,
      },
    );

    return { user };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(
    @Req() req: { user: { id: number; username?: string; password?: string } },
  ) {
    const user = req.user;
    // console.log('user:', user);
    return { user };
  }

  @Post('register')
  register(@Body() dto: RegisterDto, @Req() req: { user: User }) {
    return this.authService.register(req, dto);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    // clearCookie must use the same attributes the cookie was set with
    // (path / sameSite / secure / httpOnly) or the browser keeps it.
    this.httpAdapterHost.httpAdapter.clearCookie(
      res,
      ACCESS_TOKEN_COOKIE_NAME,
      this.authCookieOptions(),
    );

    return { message: 'Logged out' };
  }

  private authCookieOptions() {
    return {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: process.env['NODE_ENV'] === 'production',
      path: '/',
    };
  }
}
