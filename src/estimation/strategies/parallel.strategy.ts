import { Injectable } from '@nestjs/common';
import type {
  EstimationInput,
  TimeEstimationStrategy,
} from '../estimation.types.js';

/**
 * Orders run in parallel, bounded by equipment: an order occupies one slot
 * on each machine (or staff member, modeled as equipment) its items use,
 * for the order's duration. The estimate is when a slot frees up, plus the
 * order's own duration.
 */
@Injectable()
export class ParallelStrategy implements TimeEstimationStrategy {
  readonly name = 'parallel';

  estimate(input: EstimationInput): number {
    const ownSeconds = input.items.reduce((longest, item) => {
      const itemSeconds =
        item.quantity *
        item.steps.reduce((sum, step) => sum + step.duration, 0);
      return Math.max(longest, itemSeconds);
    }, 0);

    // one slot per equipment this order uses; capacity x quantity slots exist
    const slotsByEquipment = new Map<string, number>();
    for (const item of input.items) {
      for (const step of item.steps) {
        if (step.equipmentId === undefined) continue;
        slotsByEquipment.set(
          step.equipmentId,
          Math.max(
            1,
            (step.equipmentCapacity ?? 1) * (step.equipmentQuantity ?? 1),
          ),
        );
      }
    }

    let startSeconds = 0;
    for (const [equipmentId, slots] of slotsByEquipment) {
      const queue = input.kitchen.equipmentQueue.find(
        (entry) => entry.equipmentId === equipmentId,
      );
      if (!queue) continue;

      // pack the waiting orders onto the slots, oldest first; each order
      // takes the earliest-free slot for its duration
      const freeAt = Array.from<number>({ length: slots }).fill(0);
      for (const duration of queue.orderDurations) {
        let earliest = 0;
        for (let slot = 1; slot < slots; slot += 1) {
          if (freeAt[slot] < freeAt[earliest]) earliest = slot;
        }
        freeAt[earliest] += duration;
      }

      startSeconds = Math.max(startSeconds, Math.min(...freeAt));
    }

    return startSeconds + ownSeconds;
  }
}
