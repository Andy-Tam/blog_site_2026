import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../library/base.entity.js';

@Entity('users')
export class User extends BaseEntity {
  @Column()
  displayName: string;

  @Column({ type: 'text', select: false })
  password: string;

  @Column({ unique: true })
  username: string;
}
