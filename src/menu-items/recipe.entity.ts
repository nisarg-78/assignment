import { Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity.js';
import { MenuItem } from './menu-item.entity.js';

@Entity('recipe')
export class Recipe extends BaseEntity {
  @ManyToOne(() => MenuItem, { nullable: false, onDelete: 'CASCADE' })
  menuItem: MenuItem;
}
