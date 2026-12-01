import { Injectable } from '@nestjs/common';
import type {
  EstimationInput,
  TimeEstimationStrategy,
} from '../estimation.types.js';

/**
 * Every unit is prepared one after another, and the pending backlog
 * finishes first: first in, first out.
 */
@Injectable()
export class FifoStrategy implements TimeEstimationStrategy {
  readonly name = 'fifo';

  estimate(input: EstimationInput): number {
    const ownSeconds = input.items.reduce(
      (total, item) =>
        total +
        item.quantity *
          item.steps.reduce((sum, step) => sum + step.duration, 0),
      0,
    );
    return input.kitchen.backlogSeconds + ownSeconds;
  }
}
