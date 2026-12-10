import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtModule } from '@nestjs/jwt';
import env from '../../library/env.js';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from '../../auth/jwt.strategy.js';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from '../users/user.module.js';

@Module({
  imports: [
    UserModule,
    JwtModule.register({ secret: env.JWT_SECRET }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    ConfigModule.forRoot({ isGlobal: true }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtModule, PassportModule],
})
export class AuthModule {}
