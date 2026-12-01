import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import type {
  CreateIngredientDto,
  UpdateIngredientDto,
} from './ingredient.dto.js';
import { Ingredient } from './ingredient.entity.js';

@Injectable()
export class IngredientService {
  constructor(
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
  ) {}

  async create(
    restaurantId: string,
    input: CreateIngredientDto,
  ): Promise<Ingredient> {
    const restaurant = await this.findRestaurant(restaurantId);

    const ingredient = this.ingredients.create({ name: input.name });
    ingredient.restaurant = restaurant;

    return this.ingredients.save(ingredient);
  }

  async findAll(restaurantId: string): Promise<Ingredient[]> {
    await this.findRestaurant(restaurantId);
    return this.ingredients.find({
      where: { restaurant: { id: restaurantId } },
    });
  }

  findOne(restaurantId: string, id: string): Promise<Ingredient> {
    return this.findInRestaurant(restaurantId, id);
  }

  async update(
    restaurantId: string,
    id: string,
    input: UpdateIngredientDto,
  ): Promise<Ingredient> {
    const ingredient = await this.findInRestaurant(restaurantId, id);
    return this.ingredients.save(
      this.ingredients.merge(ingredient, {
        name: input.name,
        active: input.active,
      }),
    );
  }

  async remove(restaurantId: string, id: string): Promise<void> {
    const ingredient = await this.findInRestaurant(restaurantId, id);
    await this.ingredients.delete(ingredient.id);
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
  ): Promise<Ingredient> {
    const ingredient = await this.ingredients.findOneBy({
      id,
      restaurant: { id: restaurantId },
    });
    if (!ingredient)
      throw new NotFoundException(
        `No ingredient with id "${id}" in restaurant "${restaurantId}"`,
      );

    return ingredient;
  }
}
