import { Controller, Post, Body, Req } from '@nestjs/common';
import { AuthService } from './auth.service.js';
// import { RegisterDto } from './dto/RegisteUserDto';
import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/RegisteUserDto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: { username: string; password: string }) {
    return this.authService.login(dto);
  }

  @Post('register')
  register(@Body() dto: RegisterDto, @Req() req: { user: User },) {
    return this.authService.register(req,dto);
  }
}
