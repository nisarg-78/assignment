import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateRecipeStepDto, UpdateRecipeStepDto } from './recipe-step.dto.js';
import { RecipeStep } from './recipe-step.entity.js';
import { RecipeStepService } from './recipe-step.service.js';

@Controller('restaurants/:restaurantId/menu-items/:menuItemId/recipe/steps')
export class RecipeStepController {
  constructor(private readonly recipeStepService: RecipeStepService) {}

  @Post()
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Body() dto: CreateRecipeStepDto,
  ): Promise<RecipeStep> {
    return this.recipeStepService.create(restaurantId, menuItemId, dto);
  }

  @Get()
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
  ): Promise<RecipeStep[]> {
    return this.recipeStepService.findAll(restaurantId, menuItemId);
  }

  @Get(':id')
  findOne(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RecipeStep> {
    return this.recipeStepService.findOne(restaurantId, menuItemId, id);
  }

  @Patch(':id')
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecipeStepDto,
  ): Promise<RecipeStep> {
    return this.recipeStepService.update(restaurantId, menuItemId, id, dto);
  }

  @Delete(':id')
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.recipeStepService.remove(restaurantId, menuItemId, id);
  }
}
