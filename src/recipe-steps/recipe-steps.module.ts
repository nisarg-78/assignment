import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Equipment } from '../equipment/equipment.entity.js';
import { MenuItem } from '../menu-items/menu-item.entity.js';
import { Recipe } from '../menu-items/recipe.entity.js';
import { RecipeStepController } from './recipe-step.controller.js';
import { RecipeStep } from './recipe-step.entity.js';
import { RecipeStepService } from './recipe-step.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([RecipeStep, Recipe, MenuItem, Equipment]),
  ],
  controllers: [RecipeStepController],
  providers: [RecipeStepService],
})
export class RecipeStepsModule {}
