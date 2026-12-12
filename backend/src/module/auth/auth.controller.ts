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
    const isProd = process.env['NODE_ENV'] === 'production';

    this.httpAdapterHost.httpAdapter.setCookie(
      res,
      'access_token',
      accessToken,
      {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProd,
        path: '/',
        maxAge: 60 * 60,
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
    this.httpAdapterHost.httpAdapter.clearCookie(res, 'access_token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });

    return { message: 'Logged out' };
  }
}
