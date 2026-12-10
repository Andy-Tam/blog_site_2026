import { Controller, Get, Param } from '@nestjs/common';
import { UserService } from './user.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UserService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':username')
  findOne(@Param('username') username: string) {
    return this.usersService.findOne({ where: { username } });
  }
}
