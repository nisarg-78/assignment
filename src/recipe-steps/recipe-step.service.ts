import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipment } from '../equipment/equipment.entity.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';
import type {
  CreateRecipeStepDto,
  UpdateRecipeStepDto,
} from './recipe-step.dto.js';
import { RecipeStep } from './recipe-step.entity.js';

@Injectable()
export class RecipeStepService {
  constructor(
    @InjectRepository(RecipeStep)
    private readonly steps: Repository<RecipeStep>,
    @InjectRepository(Recipe)
    private readonly recipes: Repository<Recipe>,
    @InjectRepository(MenuItem)
    private readonly menuItems: Repository<MenuItem>,
    @InjectRepository(Equipment)
    private readonly equipment: Repository<Equipment>,
  ) {}

  async create(
    restaurantId: string,
    menuItemId: string,
    input: CreateRecipeStepDto,
  ): Promise<RecipeStep> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);

    const step = this.steps.create({
      description: input.description,
      duration: input.duration,
      recipe,
    });
    if (input.equipmentId !== undefined) {
      step.equipment = await this.findEquipment(
        restaurantId,
        input.equipmentId,
      );
    }
    return this.steps.save(step);
  }

  async findAll(
    restaurantId: string,
    menuItemId: string,
  ): Promise<RecipeStep[]> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    return this.steps.find({
      where: { recipe: { id: recipe.id } },
      relations: { equipment: true },
    });
  }

  async findOne(
    restaurantId: string,
    menuItemId: string,
    id: string,
  ): Promise<RecipeStep> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    return this.findInRecipe(recipe.id, id);
  }

  async update(
    restaurantId: string,
    menuItemId: string,
    id: string,
    input: UpdateRecipeStepDto,
  ): Promise<RecipeStep> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    const step = await this.findInRecipe(recipe.id, id);

    if (input.equipmentId !== undefined) {
      step.equipment = await this.findEquipment(
        restaurantId,
        input.equipmentId,
      );
    }

    return this.steps.save(
      this.steps.merge(step, {
        description: input.description,
        duration: input.duration,
        active: input.active,
      }),
    );
  }

  async remove(
    restaurantId: string,
    menuItemId: string,
    id: string,
  ): Promise<void> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    const step = await this.findInRecipe(recipe.id, id);
    await this.steps.delete(step.id);
  }

  private async findRecipe(
    restaurantId: string,
    menuItemId: string,
  ): Promise<Recipe> {
    const menuItem = await this.menuItems.findOneBy({
      id: menuItemId,
      restaurant: { id: restaurantId },
    });
    if (!menuItem)
      throw new NotFoundException(
        `No menu item with id "${menuItemId}" in restaurant "${restaurantId}"`,
      );

    const recipe = await this.recipes.findOneBy({
      menuItem: { id: menuItem.id },
    });
    if (!recipe)
      throw new NotFoundException(
        `No recipe for menu item with id "${menuItemId}"`,
      );

    return recipe;
  }

  private async findEquipment(
    restaurantId: string,
    equipmentId: string,
  ): Promise<Equipment> {
    const equipment = await this.equipment.findOneBy({
      id: equipmentId,
      restaurant: { id: restaurantId },
    });
    if (!equipment)
      throw new NotFoundException(
        `No equipment with id "${equipmentId}" in restaurant "${restaurantId}"`,
      );

    return equipment;
  }

  private async findInRecipe(
    recipeId: string,
    id: string,
  ): Promise<RecipeStep> {
    const step = await this.steps.findOneBy({
      id,
      recipe: { id: recipeId },
    });
    if (!step)
      throw new NotFoundException(
        `No recipe step with id "${id}" in this recipe`,
      );

    return step;
  }
}
