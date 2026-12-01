// one step of a menu item's recipe, as estimation needs it
export interface StepDemand {
  duration: number;

  // equipment this step occupies, if any
  equipmentId?: string;

  // units this equipment processes simultaneously
  equipmentCapacity?: number;

  // how many of these machines (or staff) exist
  equipmentQuantity?: number;
}

// one line of an order: a menu item and how many of it
export interface OrderItemDemand {
  menuItemId: string;
  quantity: number;
  steps: StepDemand[];
}

// orders waiting for one piece of equipment, oldest first
export interface EquipmentQueue {
  equipmentId: string;

  // each waiting order's duration, in seconds, oldest first
  orderDurations: number[];
}

// what the kitchen looks like right now
export interface KitchenState {
  // seconds of pending, not-yet-started orders ahead, fifo
  backlogSeconds: number;

  // per equipment: the pending orders using it, oldest first
  equipmentQueue: EquipmentQueue[];
}

// the order being estimated, plus the kitchen it will land in
export interface EstimationInput {
  items: OrderItemDemand[];
  kitchen: KitchenState;
}

/**
 * Pure: seconds the given order needs, given the kitchen's state. Strategies
 * never write anything; the services keep owning state changes.
 */
export interface TimeEstimationStrategy {
  readonly name: string;
  estimate(input: EstimationInput): number;
}
