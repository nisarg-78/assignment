import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ingredient } from '../ingredients/ingredient.entity.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';
import { RecipeIngredientController } from './recipe-ingredient.controller.js';
import { RecipeIngredient } from './recipe-ingredient.entity.js';
import { RecipeIngredientService } from './recipe-ingredient.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([RecipeIngredient, Recipe, MenuItem, Ingredient]),
  ],
  controllers: [RecipeIngredientController],
  providers: [RecipeIngredientService],
})
export class RecipeIngredientsModule {}
