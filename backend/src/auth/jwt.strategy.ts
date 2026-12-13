import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import env from '../library/env.js';
import { UserService } from '../module/users/user.service.js';
import { Request } from 'express';
import { ACCESS_TOKEN_COOKIE_NAME } from '../module/auth/auth.constants.js';

interface JwtPayload {
  id: number;
  username: string;
  displayName: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      //   jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.[ACCESS_TOKEN_COOKIE_NAME] ?? null,
        ExtractJwt.fromAuthHeaderAsBearerToken,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const { id, username, displayName } = payload;
    if (!id || !username || !displayName)
      throw new UnauthorizedException('Invalid Token');

    const user = await this.userService.findOne({ where: { id } });
    if (!user) throw new UnauthorizedException('Invalid Token');
    return { ...payload };
  }
}
