import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { EstimationInputFactory } from '../estimation/estimation-input.factory.js';
import { TIME_ESTIMATION_STRATEGY } from '../estimation/estimation.module.js';
import type { TimeEstimationStrategy } from '../estimation/estimation.types.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import type { CreateOrderDto, UpdateOrderDto } from './order.dto.js';
import { Order, OrderStatus } from './order.entity.js';
import { OrderItem } from './order-item.entity.js';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItems: Repository<OrderItem>,
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
    @InjectRepository(MenuItem)
    private readonly menuItems: Repository<MenuItem>,
    private readonly estimation: EstimationInputFactory,
    @Inject(TIME_ESTIMATION_STRATEGY)
    private readonly strategy: TimeEstimationStrategy,
  ) {}

  async create(restaurantId: string, input: CreateOrderDto): Promise<Order> {
    const restaurant = await this.findRestaurant(restaurantId);
    const menuItems = await this.findMenuItems(restaurantId, input.items);
    const estimatedTime = await this.estimateFromStrategy(
      restaurantId,
      input.items,
    );

    const order = this.orders.create({
      status: OrderStatus.Pending,
      estimatedTime,
    });
    order.restaurant = restaurant;
    await this.orders.save(order);

    const items = input.items.map((dto, index) =>
      this.orderItems.create({
        quantity: dto.quantity,
        order,
        menuItem: menuItems[index],
      }),
    );
    await this.orderItems.save(items);

    await this.withItems([order]);
    return order;
  }

  async findAll(restaurantId: string): Promise<Order[]> {
    await this.findRestaurant(restaurantId);

    const orders = await this.orders.find({
      where: { restaurant: { id: restaurantId } },
    });
    return this.withItems(orders);
  }

  async findOne(restaurantId: string, id: string): Promise<Order> {
    const order = await this.findInRestaurant(restaurantId, id);
    await this.withItems([order]);
    return order;
  }

  async update(
    restaurantId: string,
    id: string,
    input: UpdateOrderDto,
  ): Promise<Order> {
    const order = await this.findInRestaurant(restaurantId, id);

    const changes: {
      estimatedTime?: Date;
      status?: OrderStatus;
      actualTime?: Date;
      active?: boolean;
    } = { status: input.status, active: input.active };
    if (input.estimatedTime !== undefined) {
      changes.estimatedTime = this.parseEstimatedTime(input.estimatedTime);
    }
    if (input.status === OrderStatus.Completed && !order.actualTime) {
      // the kitchen's record of when the order was really done
      changes.actualTime = new Date();
    }

    const updated = await this.orders.save(this.orders.merge(order, changes));
    await this.withItems([updated]);
    return updated;
  }

  async remove(restaurantId: string, id: string): Promise<void> {
    const order = await this.findInRestaurant(restaurantId, id);
    await this.orders.delete(order.id);
  }

  private async estimateFromStrategy(
    restaurantId: string,
    items: CreateOrderDto['items'],
  ): Promise<Date> {
    const input = await this.estimation.build(restaurantId, items);
    return new Date(Date.now() + this.strategy.estimate(input) * 1000);
  }

  private parseEstimatedTime(estimatedTime: string): Date {
    const parsed = new Date(estimatedTime);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException('estimatedTime is not a valid date');
    }
    if (parsed.getTime() <= Date.now()) {
      throw new BadRequestException('estimatedTime must be in the future');
    }
    return parsed;
  }

  private async findMenuItems(
    restaurantId: string,
    items: CreateOrderDto['items'],
  ): Promise<MenuItem[]> {
    const ids = [...new Set(items.map((dto) => dto.menuItemId))];
    const found = await this.menuItems.find({
      where: { id: In(ids), restaurant: { id: restaurantId } },
    });
    const byId = new Map(found.map((menuItem) => [menuItem.id, menuItem]));
    const missing = ids.filter((id) => !byId.has(id));
    if (missing.length > 0) {
      throw new NotFoundException(
        `No menu item with id "${missing[0]}" in restaurant "${restaurantId}"`,
      );
    }
    return items.map((dto) => byId.get(dto.menuItemId)!);
  }

  private async withItems(orders: Order[]): Promise<Order[]> {
    if (orders.length === 0) return orders;

    const items = await this.orderItems.find({
      where: { order: In(orders.map((order) => order.id)) },
      relations: { order: true, menuItem: true },
    });

    const menuItemsById = new Map(
      items.map((item) => [item.menuItem.id, item.menuItem]),
    );
    await this.estimation.withMenuDurations([...menuItemsById.values()]);

    const byOrder = new Map<string, OrderItem[]>();
    for (const item of items) {
      const list = byOrder.get(item.order.id) ?? [];
      list.push(item);
      byOrder.set(item.order.id, list);
    }
    for (const order of orders) {
      order.items = byOrder.get(order.id) ?? [];
    }
    return orders;
  }

  private async findRestaurant(restaurantId: string): Promise<Restaurant> {
    const restaurant = await this.restaurants.findOneBy({ id: restaurantId });
    if (!restaurant)
      throw new NotFoundException(`No restaurant with id "${restaurantId}"`);

    return restaurant;
  }

  private async findInRestaurant(
    restaurantId: string,
    id: string,
  ): Promise<Order> {
    const order = await this.orders.findOneBy({
      id,
      restaurant: { id: restaurantId },
    });
    if (!order)
      throw new NotFoundException(
        `No order with id "${id}" in restaurant "${restaurantId}"`,
      );

    return order;
  }
}
