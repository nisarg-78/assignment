import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import type { OrderItem } from './order-item.entity.js';

export enum OrderStatus {
  Pending = 'pending',
  Preparing = 'preparing',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

// "order" is a reserved word in SQL, hence the plural table name.
@Entity('orders')
export class Order extends BaseEntity {
  @Column()
  estimatedTime: Date;

  @Column({ nullable: true })
  actualTime?: Date;

  @Column()
  status: OrderStatus;

  // the menu items this order contains, filled on read
  items?: OrderItem[];

  @ManyToOne(() => Restaurant, { nullable: false })
  restaurant: Restaurant;
}
