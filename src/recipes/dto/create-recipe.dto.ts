import { IsString, IsOptional, IsInt, Length, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { CreateRecipeIngredientDto } from './create-recipe-ingredient.dto.js';
import { PartialCategoryDto } from '../../categories/dto/partial-category.dto.js';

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
  @Length(0, 255)
  originalSource?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  ovenTemperatureCelsius?: number;
  
  @IsOptional()
  @IsString()
  ovenMode?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  cookMinutes?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  totalMinutes?: number;
  
  @IsOptional()
  @IsString()
  comments?: string;
  
  @IsOptional()
  @IsString()
  importedIngredients?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateRecipeIngredientDto)
  ingredients: CreateRecipeIngredientDto[];
  
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PartialCategoryDto)
  categories: PartialCategoryDto[];
}