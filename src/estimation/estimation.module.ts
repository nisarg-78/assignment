import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';
import { Order } from '../orders/order.entity.js';
import { OrderItem } from '../orders/order-item.entity.js';
import { RecipeStep } from '../recipe-steps/recipe-step.entity.js';
import { EstimationInputFactory } from './estimation-input.factory.js';
import type { TimeEstimationStrategy } from './estimation.types.js';
import { FifoStrategy } from './strategies/fifo.strategy.js';
import { ParallelStrategy } from './strategies/parallel.strategy.js';

export const TIME_ESTIMATION_STRATEGY = Symbol('TIME_ESTIMATION_STRATEGY');

const DEFAULT_STRATEGY = 'fifo';

@Module({
  imports: [
    TypeOrmModule.forFeature([MenuItem, Recipe, RecipeStep, Order, OrderItem]),
  ],
  providers: [
    EstimationInputFactory,
    FifoStrategy,
    ParallelStrategy,
    {
      provide: TIME_ESTIMATION_STRATEGY,
      useFactory: (
        ...strategies: TimeEstimationStrategy[]
      ): TimeEstimationStrategy => {
        const byName = new Map(
          strategies.map((strategy) => [strategy.name, strategy]),
        );
        const name = process.env.ESTIMATION_STRATEGY ?? DEFAULT_STRATEGY;
        const strategy = byName.get(name);
        if (!strategy) {
          throw new Error(`Unknown ESTIMATION_STRATEGY "${name}"`);
        }
        return strategy;
      },
      inject: [FifoStrategy, ParallelStrategy],
    },
  ],
  exports: [TIME_ESTIMATION_STRATEGY, EstimationInputFactory],
})
export class EstimationModule {}
