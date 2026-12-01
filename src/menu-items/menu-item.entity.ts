import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';

@Entity('menu_item')
export class MenuItem extends BaseEntity {
  @Column()
  name: string;

  // sum of the recipe's step durations
  duration?: number;

  @ManyToOne(() => Restaurant, { nullable: false })
  restaurant: Restaurant;
}
