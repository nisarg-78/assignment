import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateEquipmentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(0)
  capacity: number;

  @IsInt()
  @Min(0)
  quantity: number;
}

export class UpdateEquipmentDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsNumber()
  @Min(0)
  capacity?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  quantity?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;
}
