import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from './entities/user.entity.js';
import { BaseService } from '../base/base.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UserService extends BaseService<User> {
  constructor(dataSource: DataSource) {
    super(dataSource, User);
  }

  update(
    req: { user: { id: number; username: string } },
    id: number,
    updateUserDto: UpdateUserDto,
  ) {
    return super.update(req, id, updateUserDto);
  }

  remove(req: { user: { id: number; username: string } }, id: number) {
    return super.trash(req, id);
  }
}
