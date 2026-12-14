import {
  ForbiddenException,
  Injectable,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
// import { UserService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
// import { User } from '../users/entities/user.entity.js';
import { IsString, MaxLength, MinLength } from 'class-validator';
import * as bcrypt from 'bcrypt';
// import { RegisterDto } from './dto/RegisteUserDto.js';
import env from '../../library/env.js';
import { UserService } from '../users/user.service.js';
import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/RegisteUserDto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: { username: string; password: string }) {
    const user = await this.usersService.findOne({
      select: { id:true, username: true, password: true, displayName: true },
      where: { username: dto.username.toLowerCase() },
    });
    if (!user) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }
    const correctPassword = await bcrypt.compare(dto.password, user?.password);
    if (!correctPassword)
      throw new UnauthorizedException('incorrect username or password');
    const response: Partial<User> = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
    };
    const accessToken = this.jwtService.sign(response);

    return { status: 'success', accessToken, user: response };
  }

  async register(req: any, dto: RegisterDto) {
    // First-account mode: public registration is only open while the
    // users table is empty, so the author can create the first account
    // on a fresh production database. Once any account exists (even a
    // soft-deleted one), registration is closed for everyone.
    if ((await this.usersService.countAll()) > 0) {
      throw new ForbiddenException('註冊已關閉');
    }
    const normalisedUsername = dto.username.trim().toLowerCase();
    const existing = await this.usersService.findOne({
      where: {
        username: normalisedUsername,
      },
    });
    if (existing) {
      throw new UnauthorizedException('使用者名稱已存在');
    }
    const passwordHash = await bcrypt.hash(
      dto.password,
      +env.USER_PASSWORD_HASH_ROUND,
    );
    // Allowlist writable fields (no ValidationPipe whitelist): a client
    // must not be able to inject id / createdBy / deletedAt etc.
    const user = await this.usersService.create(req, {
      username: normalisedUsername,
      displayName: dto.displayName,
      password: passwordHash,
    });
    // Never return the password hash (the entity's select:false only
    // applies to queries, not to the saved entity).
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
    };
  }
}
