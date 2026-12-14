import { IsString, IsOptional, IsInt, Length, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { CreateIngredientDto } from '../../ingredients/dto/create-ingredient.dto.js';
import { CreateCategoryDto } from '../../categories/dto/create-category.dto.js';

export enum RecipeStatus {
  'Totry' = 0,
  'ToTryAgain' = 1,
  'Ok' = 2,
}

export class CreateRecipeDto {
  @IsString()
  @Length(1, 255)
  name: string;
  
  @IsOptional()
  @IsString()
  instructions?: string;

  @Transform(({ value }) => (value === '' ? undefined : value))
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  basePortions?: number;

  @Type(() => Number)
  @IsEnum(RecipeStatus)
  status: RecipeStatus = RecipeStatus.Totry;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  originalSource?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateIngredientDto)
  ingredients: CreateIngredientDto[];
  
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateCategoryDto)
  categories: CreateCategoryDto[];
}