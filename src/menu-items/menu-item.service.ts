import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Equipment } from '../equipment/equipment.entity.js';
import { Ingredient } from '../ingredients/ingredient.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import { RecipeIngredient } from '../recipe-ingredients/recipe-ingredient.entity.js';
import { RecipeStep } from '../recipe-steps/recipe-step.entity.js';
import type {
  CreateMenuItemDto,
  CreateRecipeDto,
  UpdateMenuItemDto,
} from './menu-item.dto.js';
import { MenuItem } from './menu-item.entity.js';
import { Recipe } from './recipe.entity.js';

@Injectable()
export class MenuItemService {
  constructor(
    @InjectRepository(MenuItem)
    private readonly menuItems: Repository<MenuItem>,
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
    @InjectRepository(Recipe)
    private readonly recipes: Repository<Recipe>,
    @InjectRepository(RecipeStep)
    private readonly steps: Repository<RecipeStep>,
    @InjectRepository(RecipeIngredient)
    private readonly recipeIngredients: Repository<RecipeIngredient>,
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
    @InjectRepository(Equipment)
    private readonly equipment: Repository<Equipment>,
  ) {}

  async create(
    restaurantId: string,
    input: CreateMenuItemDto,
  ): Promise<MenuItem> {
    const restaurant = await this.findRestaurant(restaurantId);
    // validate before writing anything, so a rejected payload leaves no rows
    const ingredients = await this.findIngredients(restaurantId, input.recipe);
    const stepEquipment = await this.findStepEquipment(
      restaurantId,
      input.recipe,
    );

    const menuItem = this.menuItems.create({ name: input.name });
    menuItem.restaurant = restaurant;
    await this.menuItems.save(menuItem);

    await this.saveRecipe(menuItem, input.recipe, ingredients, stepEquipment);

    menuItem.duration = this.durationOf(input.recipe);
    return menuItem;
  }

  async findAll(restaurantId: string): Promise<MenuItem[]> {
    await this.findRestaurant(restaurantId);

    const menuItems = await this.menuItems.find({
      where: { restaurant: { id: restaurantId } },
    });
    return this.withDurations(menuItems);
  }

  async findOne(restaurantId: string, id: string): Promise<MenuItem> {
    const menuItem = await this.findInRestaurant(restaurantId, id);
    await this.withDurations([menuItem]);
    return menuItem;
  }

  async update(
    restaurantId: string,
    id: string,
    input: UpdateMenuItemDto,
  ): Promise<MenuItem> {
    const menuItem = await this.findInRestaurant(restaurantId, id);

    if (input.recipe !== undefined) {
      const ingredients = await this.findIngredients(
        restaurantId,
        input.recipe,
      );
      const stepEquipment = await this.findStepEquipment(
        restaurantId,
        input.recipe,
      );

      const oldRecipe = await this.recipes.findOneBy({
        menuItem: { id: menuItem.id },
      });
      if (oldRecipe) await this.recipes.delete(oldRecipe.id);

      await this.saveRecipe(menuItem, input.recipe, ingredients, stepEquipment);
    }

    const updated = await this.menuItems.save(
      this.menuItems.merge(menuItem, {
        name: input.name,
        active: input.active,
      }),
    );

    if (input.recipe !== undefined) {
      updated.duration = this.durationOf(input.recipe);
    } else {
      await this.withDurations([updated]);
    }
    return updated;
  }

  async remove(restaurantId: string, id: string): Promise<void> {
    const menuItem = await this.findInRestaurant(restaurantId, id);
    await this.menuItems.delete(menuItem.id);
  }

  private durationOf(recipe: CreateRecipeDto): number {
    return recipe.steps.reduce((total, step) => total + step.duration, 0);
  }

  private async saveRecipe(
    menuItem: MenuItem,
    input: CreateRecipeDto,
    ingredients: Ingredient[],
    stepEquipment: Map<string, Equipment>,
  ): Promise<void> {
    const recipe = this.recipes.create();
    recipe.menuItem = menuItem;
    await this.recipes.save(recipe);

    if (input.steps.length > 0) {
      const steps = input.steps.map((step) =>
        this.steps.create({
          description: step.description,
          duration: step.duration,
          recipe,
          equipment:
            step.equipmentId !== undefined
              ? stepEquipment.get(step.equipmentId)
              : undefined,
        }),
      );
      await this.steps.save(steps);
    }

    if (input.ingredients.length > 0) {
      const joins = input.ingredients.map((dto, index) =>
        this.recipeIngredients.create({
          quantity: dto.quantity,
          recipe,
          ingredient: ingredients[index],
        }),
      );
      await this.recipeIngredients.save(joins);
    }
  }

  private async findIngredients(
    restaurantId: string,
    input: CreateRecipeDto,
  ): Promise<Ingredient[]> {
    const ids = [...new Set(input.ingredients.map((dto) => dto.ingredientId))];
    if (ids.length === 0) return [];

    const found = await this.ingredients.find({
      where: { id: In(ids), restaurant: { id: restaurantId } },
    });
    const byId = new Map(
      found.map((ingredient) => [ingredient.id, ingredient]),
    );
    const missing = ids.filter((id) => !byId.has(id));
    if (missing.length > 0) {
      throw new NotFoundException(
        `No ingredient with id "${missing[0]}" in restaurant "${restaurantId}"`,
      );
    }
    return input.ingredients.map((dto) => byId.get(dto.ingredientId)!);
  }

  private async findStepEquipment(
    restaurantId: string,
    input: CreateRecipeDto,
  ): Promise<Map<string, Equipment>> {
    const ids = [
      ...new Set(
        input.steps
          .map((step) => step.equipmentId)
          .filter((id) => id !== undefined),
      ),
    ];
    if (ids.length === 0) return new Map();

    const found = await this.equipment.find({
      where: { id: In(ids), restaurant: { id: restaurantId } },
    });
    const byId = new Map(found.map((piece) => [piece.id, piece]));
    const missing = ids.filter((id) => !byId.has(id));
    if (missing.length > 0) {
      throw new NotFoundException(
        `No equipment with id "${missing[0]}" in restaurant "${restaurantId}"`,
      );
    }
    return byId;
  }

  private async withDurations(menuItems: MenuItem[]): Promise<MenuItem[]> {
    if (menuItems.length === 0) return menuItems;

    const recipes = await this.recipes.find({
      where: { menuItem: In(menuItems.map((menuItem) => menuItem.id)) },
      relations: { menuItem: true },
    });
    const recipeIds = recipes.map((recipe) => recipe.id);

    const steps =
      recipeIds.length > 0
        ? await this.steps.find({
            where: { recipe: In(recipeIds) },
            relations: { recipe: true },
          })
        : [];

    const stepSums = new Map<string, number>();
    for (const step of steps) {
      stepSums.set(
        step.recipe.id,
        (stepSums.get(step.recipe.id) ?? 0) + step.duration,
      );
    }

    const durations = new Map<string, number>();
    for (const recipe of recipes) {
      durations.set(recipe.menuItem.id, stepSums.get(recipe.id) ?? 0);
    }
    for (const menuItem of menuItems) {
      menuItem.duration = durations.get(menuItem.id) ?? 0;
    }
    return menuItems;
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
  ): Promise<MenuItem> {
    const menuItem = await this.menuItems.findOneBy({
      id,
      restaurant: { id: restaurantId },
    });
    if (!menuItem)
      throw new NotFoundException(
        `No menu item with id "${id}" in restaurant "${restaurantId}"`,
      );

    return menuItem;
  }
}
