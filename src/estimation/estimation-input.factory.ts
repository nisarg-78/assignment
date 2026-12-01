import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';
import { Order, OrderStatus } from '../orders/order.entity.js';
import { OrderItem } from '../orders/order-item.entity.js';
import { RecipeStep } from '../recipe-steps/recipe-step.entity.js';
import type {
  EstimationInput,
  KitchenState,
  OrderItemDemand,
  StepDemand,
} from './estimation.types.js';

/**
 * Assembles what a strategy needs to estimate an order: the order's items
 * with their recipes' steps (and the equipment those steps occupy), plus
 * the kitchen's pending backlog. Everything is read; nothing is written.
 */
@Injectable()
export class EstimationInputFactory {
  constructor(
    @InjectRepository(MenuItem)
    private readonly menuItems: Repository<MenuItem>,
    @InjectRepository(Recipe)
    private readonly recipes: Repository<Recipe>,
    @InjectRepository(RecipeStep)
    private readonly steps: Repository<RecipeStep>,
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItems: Repository<OrderItem>,
  ) {}

  // builds the input for an order that has not been placed yet
  async build(
    restaurantId: string,
    items: { menuItemId: string; quantity: number }[],
  ): Promise<EstimationInput> {
    return {
      items: await this.demandsFor(items),
      kitchen: await this.kitchen(restaurantId),
    };
  }

  async withMenuDurations(menuItems: MenuItem[]): Promise<MenuItem[]> {
    if (menuItems.length === 0) return menuItems;

    const stepsByMenuItem = await this.stepsByMenuItem(
      menuItems.map((menuItem) => menuItem.id),
    );
    for (const menuItem of menuItems) {
      menuItem.duration = (stepsByMenuItem.get(menuItem.id) ?? []).reduce(
        (sum, step) => sum + step.duration,
        0,
      );
    }
    return menuItems;
  }

  private async demandsFor(
    items: { menuItemId: string; quantity: number }[],
  ): Promise<OrderItemDemand[]> {
    if (items.length === 0) return [];

    const stepsByMenuItem = await this.stepsByMenuItem(
      items.map((item) => item.menuItemId),
    );
    return items.map((item) => ({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      steps: stepsByMenuItem.get(item.menuItemId) ?? [],
    }));
  }

  // the pending orders: the fifo backlog and each equipment's queue
  private async kitchen(restaurantId: string): Promise<KitchenState> {
    const pending = await this.orders.find({
      where: { restaurant: { id: restaurantId }, status: OrderStatus.Pending },
      order: { createdAt: 'ASC' },
    });
    if (pending.length === 0) {
      return { backlogSeconds: 0, equipmentQueue: [] };
    }

    const items = await this.orderItems.find({
      where: { order: In(pending.map((order) => order.id)) },
      relations: { order: true, menuItem: true },
    });
    const itemsByOrder = new Map<
      string,
      { menuItemId: string; quantity: number }[]
    >();
    for (const item of items) {
      const list = itemsByOrder.get(item.order.id) ?? [];
      list.push({ menuItemId: item.menuItem.id, quantity: item.quantity });
      itemsByOrder.set(item.order.id, list);
    }

    let backlogSeconds = 0;
    const queue = new Map<string, number[]>();
    for (const order of pending) {
      const demands = await this.demandsFor(itemsByOrder.get(order.id) ?? []);

      let ownSeconds = 0;
      const equipmentIds = new Set<string>();
      for (const demand of demands) {
        const seconds =
          demand.quantity *
          demand.steps.reduce((sum, step) => sum + step.duration, 0);
        backlogSeconds += seconds;
        ownSeconds = Math.max(ownSeconds, seconds);

        for (const step of demand.steps) {
          if (step.equipmentId !== undefined) {
            equipmentIds.add(step.equipmentId);
          }
        }
      }

      // the order occupies one slot on each equipment it uses
      for (const equipmentId of equipmentIds) {
        const list = queue.get(equipmentId) ?? [];
        list.push(ownSeconds);
        queue.set(equipmentId, list);
      }
    }

    const equipmentQueue = [...queue.entries()].map(
      ([equipmentId, orderDurations]) => ({ equipmentId, orderDurations }),
    );
    return { backlogSeconds, equipmentQueue };
  }

  // recipe steps per menu item, with their equipment's capacity
  private async stepsByMenuItem(
    menuItemIds: string[],
  ): Promise<Map<string, StepDemand[]>> {
    const ids = [...new Set(menuItemIds)];
    if (ids.length === 0) return new Map();

    const recipes = await this.recipes.find({
      where: { menuItem: In(ids) },
      relations: { menuItem: true },
    });
    if (recipes.length === 0) return new Map();

    const steps = await this.steps.find({
      where: { recipe: In(recipes.map((recipe) => recipe.id)) },
      relations: { recipe: true, equipment: true },
    });

    const recipeToMenuItem = new Map(
      recipes.map((recipe) => [recipe.id, recipe.menuItem.id]),
    );
    const byMenuItem = new Map<string, StepDemand[]>();
    for (const step of steps) {
      const menuItemId = recipeToMenuItem.get(step.recipe.id);
      if (menuItemId === undefined) continue;

      const list = byMenuItem.get(menuItemId) ?? [];
      list.push({
        duration: step.duration,
        equipmentId: step.equipment?.id,
        equipmentCapacity: step.equipment?.capacity,
        equipmentQuantity: step.equipment?.quantity,
      });
      byMenuItem.set(menuItemId, list);
    }
    return byMenuItem;
  }
}
