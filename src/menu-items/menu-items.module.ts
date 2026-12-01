import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Equipment } from '../equipment/equipment.entity.js';
import { Ingredient } from '../ingredients/ingredient.entity.js';
import { RecipeIngredient } from '../recipe-ingredients/recipe-ingredient.entity.js';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import { RecipeStep } from '../recipe-steps/recipe-step.entity.js';
import { MenuItemController } from './menu-item.controller.js';
import { MenuItem } from './menu-item.entity.js';
import { MenuItemService } from './menu-item.service.js';
import { Recipe } from './recipe.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MenuItem,
      Restaurant,
      Recipe,
      RecipeStep,
      RecipeIngredient,
      Ingredient,
      Equipment,
    ]),
  ],
  controllers: [MenuItemController],
  providers: [MenuItemService],
})
export class MenuItemsModule {}
