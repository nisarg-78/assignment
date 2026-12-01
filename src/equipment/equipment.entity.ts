import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';

@Entity('equipment')
export class Equipment extends BaseEntity {
  @Column()
  name: string;

  @Column()
  capacity: number;

  @Column()
  quantity: number;

  @ManyToOne(() => Restaurant, { nullable: false })
  restaurant: Restaurant;
}
