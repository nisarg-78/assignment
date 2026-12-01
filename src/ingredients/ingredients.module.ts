import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Restaurant } from '../restaurants/restaurant.entity.js';
import { IngredientController } from './ingredient.controller.js';
import { Ingredient } from './ingredient.entity.js';
import { IngredientService } from './ingredient.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Ingredient, Restaurant])],
  controllers: [IngredientController],
  providers: [IngredientService],
})
export class IngredientsModule {}
