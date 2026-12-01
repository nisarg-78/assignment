import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant } from './restaurant.entity.js';
import type {
  CreateRestaurantDto,
  UpdateRestaurantDto,
} from './restaurant.dto.js';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
  ) {}

  create(input: CreateRestaurantDto): Promise<Restaurant> {
    return this.restaurants.save(this.restaurants.create(input));
  }

  findAll(): Promise<Restaurant[]> {
    return this.restaurants.find();
  }

  async findOne(id: string): Promise<Restaurant> {
    const restaurant = await this.restaurants.findOneBy({ id });
    if (!restaurant)
      throw new NotFoundException(`No restaurant with id "${id}"`);
    return restaurant;
  }

  async update(id: string, input: UpdateRestaurantDto): Promise<Restaurant> {
    const restaurant = await this.findOne(id);
    return this.restaurants.save(this.restaurants.merge(restaurant, input));
  }

  async remove(id: string): Promise<void> {
    const result = await this.restaurants.delete(id);
    if (!result.affected)
      throw new NotFoundException(`No restaurant with id "${id}"`);
  }
}
