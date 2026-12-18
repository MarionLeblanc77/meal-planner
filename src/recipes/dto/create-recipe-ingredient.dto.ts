import { IsString, IsOptional, IsInt, Length, IsEnum, IsArray, ValidateNested, IsNumber } from 'class-validator';
import { PartialIngredientDto } from '../../ingredients/dto/partial-ingredient.dto.js';
import { Type } from 'class-transformer';

export class CreateRecipeIngredientDto {
  @Type(() => Number)
  @IsNumber()
  quantity: number;
  
  @IsString()
  unit: string;

  @ValidateNested({ each: true })
  @Type(() => PartialIngredientDto)
  ingredient: PartialIngredientDto;
}