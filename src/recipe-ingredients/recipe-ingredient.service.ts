import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ingredient } from '../ingredients/ingredient.entity.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';
import type {
  CreateRecipeIngredientDto,
  UpdateRecipeIngredientDto,
} from './recipe-ingredient.dto.js';
import { RecipeIngredient } from './recipe-ingredient.entity.js';

@Injectable()
export class RecipeIngredientService {
  constructor(
    @InjectRepository(RecipeIngredient)
    private readonly recipeIngredients: Repository<RecipeIngredient>,
    @InjectRepository(Recipe)
    private readonly recipes: Repository<Recipe>,
    @InjectRepository(MenuItem)
    private readonly menuItems: Repository<MenuItem>,
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
  ) {}

  async create(
    restaurantId: string,
    menuItemId: string,
    input: CreateRecipeIngredientDto,
  ): Promise<RecipeIngredient> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    const ingredient = await this.findIngredient(
      restaurantId,
      input.ingredientId,
    );

    const recipeIngredient = this.recipeIngredients.create({
      quantity: input.quantity,
      recipe,
      ingredient,
    });
    return this.recipeIngredients.save(recipeIngredient);
  }

  async findAll(
    restaurantId: string,
    menuItemId: string,
  ): Promise<RecipeIngredient[]> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    return this.recipeIngredients.find({
      where: { recipe: { id: recipe.id } },
      relations: { ingredient: true },
    });
  }

  async findOne(
    restaurantId: string,
    menuItemId: string,
    id: string,
  ): Promise<RecipeIngredient> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    return this.findInRecipe(recipe.id, id);
  }

  async update(
    restaurantId: string,
    menuItemId: string,
    id: string,
    input: UpdateRecipeIngredientDto,
  ): Promise<RecipeIngredient> {
    const recipe = await this.findRecipe(restaurantId, menuItemId);
    const recipeIngredient = await this.findInRecipe(recipe.id, id);
    return this.recipeIngredients.save(
      this.recipeIngredients.merge(recipeIngredient, {
        quantity: input.quantity,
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
    const recipeIngredient = await this.findInRecipe(recipe.id, id);
    await this.recipeIngredients.delete(recipeIngredient.id);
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

  private async findIngredient(
    restaurantId: string,
    ingredientId: string,
  ): Promise<Ingredient> {
    const ingredient = await this.ingredients.findOneBy({
      id: ingredientId,
      restaurant: { id: restaurantId },
    });
    if (!ingredient)
      throw new NotFoundException(
        `No ingredient with id "${ingredientId}" in restaurant "${restaurantId}"`,
      );

    return ingredient;
  }

  private async findInRecipe(
    recipeId: string,
    id: string,
  ): Promise<RecipeIngredient> {
    const recipeIngredient = await this.recipeIngredients.findOneBy({
      id,
      recipe: { id: recipeId },
    });
    if (!recipeIngredient)
      throw new NotFoundException(
        `No recipe ingredient with id "${id}" in this recipe`,
      );

    return recipeIngredient;
  }
}
