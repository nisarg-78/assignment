import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';

@Entity('restaurant')
export class Restaurant extends BaseEntity {
  @Column()
  name: string;
}
