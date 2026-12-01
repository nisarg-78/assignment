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
import {
  CreateRecipeIngredientDto,
  UpdateRecipeIngredientDto,
} from './recipe-ingredient.dto.js';
import { RecipeIngredient } from './recipe-ingredient.entity.js';
import { RecipeIngredientService } from './recipe-ingredient.service.js';

@Controller(
  'restaurants/:restaurantId/menu-items/:menuItemId/recipe/ingredients',
)
export class RecipeIngredientController {
  constructor(
    private readonly recipeIngredientService: RecipeIngredientService,
  ) {}

  @Post()
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Body() dto: CreateRecipeIngredientDto,
  ): Promise<RecipeIngredient> {
    return this.recipeIngredientService.create(restaurantId, menuItemId, dto);
  }

  @Get()
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
  ): Promise<RecipeIngredient[]> {
    return this.recipeIngredientService.findAll(restaurantId, menuItemId);
  }

  @Get(':id')
  findOne(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RecipeIngredient> {
    return this.recipeIngredientService.findOne(restaurantId, menuItemId, id);
  }

  @Patch(':id')
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecipeIngredientDto,
  ): Promise<RecipeIngredient> {
    return this.recipeIngredientService.update(
      restaurantId,
      menuItemId,
      id,
      dto,
    );
  }

  @Delete(':id')
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('menuItemId', ParseUUIDPipe) menuItemId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.recipeIngredientService.remove(restaurantId, menuItemId, id);
  }
}
