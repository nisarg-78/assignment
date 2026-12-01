import { IsBoolean, IsNumber, IsUUID, Min, ValidateIf } from 'class-validator';

export class CreateRecipeIngredientDto {
  @IsUUID()
  ingredientId: string;

  @IsNumber()
  @Min(0)
  quantity: number;
}

export class UpdateRecipeIngredientDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsNumber()
  @Min(0)
  quantity?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;
}
