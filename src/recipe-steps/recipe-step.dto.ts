import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateRecipeStepDto {
  @IsString()
  @IsNotEmpty()
  description: string;

  @IsInt()
  @Min(0)
  duration: number;

  // equipment this step occupies, of the same restaurant
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID()
  equipmentId?: string;
}

export class UpdateRecipeStepDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  duration?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsUUID()
  equipmentId?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;
}
