import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Order } from './order.entity.js';

@Entity('order_item')
export class OrderItem extends BaseEntity {
  @Column()
  quantity: number;

  @ManyToOne(() => Order, { nullable: false, onDelete: 'CASCADE' })
  order: Order;

  @ManyToOne(() => MenuItem, { nullable: false })
  menuItem: MenuItem;
}
