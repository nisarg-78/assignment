import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstimationModule } from '../estimation/estimation.module.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import { OrderController } from './order.controller.js';
import { Order } from './order.entity.js';
import { OrderItem } from './order-item.entity.js';
import { OrderService } from './order.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Restaurant, MenuItem]),
    EstimationModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrdersModule {}
