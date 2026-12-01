import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { CreateRecipeIngredientDto } from '../recipe-ingredients/recipe-ingredient.dto.js';
import { CreateRecipeStepDto } from '../recipe-steps/recipe-step.dto.js';

export class CreateRecipeDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRecipeStepDto)
  steps: CreateRecipeStepDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRecipeIngredientDto)
  ingredients: CreateRecipeIngredientDto[];
}

export class CreateMenuItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateRecipeDto)
  recipe: CreateRecipeDto;
}

export class UpdateMenuItemDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;

  // when given, replaces the whole recipe, steps and ingredients included
  @ValidateIf((_, value) => value !== undefined)
  @ValidateNested()
  @Type(() => CreateRecipeDto)
  recipe?: CreateRecipeDto;
}
