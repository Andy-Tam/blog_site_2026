import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Like JwtAuthGuard, but never rejects the request: a missing, expired or
 * invalid token simply means the request is treated as anonymous
 * (req.user === undefined). Used for endpoints that are public for
 * published content but expose extra content to the authenticated owner.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = any>(err: any, user: any): TUser {
    return (user || undefined) as TUser;
  }
}
