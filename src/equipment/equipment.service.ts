import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import type {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from './equipment.dto.js';
import { Equipment } from './equipment.entity.js';

@Injectable()
export class EquipmentService {
  constructor(
    @InjectRepository(Equipment)
    private readonly equipment: Repository<Equipment>,
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
  ) {}

  async create(
    restaurantId: string,
    input: CreateEquipmentDto,
  ): Promise<Equipment> {
    const restaurant = await this.findRestaurant(restaurantId);

    const equipment = this.equipment.create(input);
    equipment.restaurant = restaurant;

    return this.equipment.save(equipment);
  }

  async findAll(restaurantId: string): Promise<Equipment[]> {
    await this.findRestaurant(restaurantId);
    return this.equipment.find({
      where: { restaurant: { id: restaurantId } },
    });
  }

  findOne(restaurantId: string, id: string): Promise<Equipment> {
    return this.findInRestaurant(restaurantId, id);
  }

  async update(
    restaurantId: string,
    id: string,
    input: UpdateEquipmentDto,
  ): Promise<Equipment> {
    const equipment = await this.findInRestaurant(restaurantId, id);
    return this.equipment.save(this.equipment.merge(equipment, input));
  }

  async remove(restaurantId: string, id: string): Promise<void> {
    const equipment = await this.findInRestaurant(restaurantId, id);
    await this.equipment.delete(equipment.id);
  }

  private async findRestaurant(restaurantId: string): Promise<Restaurant> {
    const restaurant = await this.restaurants.findOneBy({ id: restaurantId });
    if (!restaurant) {
      throw new NotFoundException(`No restaurant with id "${restaurantId}"`);
    }
    return restaurant;
  }

  private async findInRestaurant(
    restaurantId: string,
    id: string,
  ): Promise<Equipment> {
    const equipment = await this.equipment.findOneBy({
      id,
      restaurant: { id: restaurantId },
    });
    if (!equipment) {
      throw new NotFoundException(
        `No equipment with id "${id}" in restaurant "${restaurantId}"`,
      );
    }
    return equipment;
  }
}
