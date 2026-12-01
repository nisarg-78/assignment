import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';

@Entity('ingredient')
export class Ingredient extends BaseEntity {
  @Column()
  name: string;

  @ManyToOne(() => Restaurant, { nullable: false })
  restaurant: Restaurant;
}
