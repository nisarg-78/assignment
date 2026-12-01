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
import { CreateIngredientDto, UpdateIngredientDto } from './ingredient.dto.js';
import { Ingredient } from './ingredient.entity.js';
import { IngredientService } from './ingredient.service.js';

@Controller('restaurants/:restaurantId/ingredients')
export class IngredientController {
  constructor(private readonly ingredientService: IngredientService) {}

  @Post()
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: CreateIngredientDto,
  ): Promise<Ingredient> {
    return this.ingredientService.create(restaurantId, dto);
  }

  @Get()
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<Ingredient[]> {
    return this.ingredientService.findAll(restaurantId);
  }

  @Get(':id')
  findOne(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Ingredient> {
    return this.ingredientService.findOne(restaurantId, id);
  }

  @Patch(':id')
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateIngredientDto,
  ): Promise<Ingredient> {
    return this.ingredientService.update(restaurantId, id, dto);
  }

  @Delete(':id')
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.ingredientService.remove(restaurantId, id);
  }
}
