import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UserService } from './user.service.js';

@Module({
  controllers: [UsersController],
  providers: [UserService],exports:[UserService]
})
export class UserModule {}
