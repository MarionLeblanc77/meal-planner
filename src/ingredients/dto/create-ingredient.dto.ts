import { IsString, IsOptional, Length, IsBoolean, IsArray } from 'class-validator';
import { RecipeToIngredient } from '../../recipes/entities/recipe-ingredient.entity.js';

export class CreateIngredientDto {
    @IsString()
    @Length(1, 255)
    name: string;
    
    @IsOptional()
    @IsBoolean ()
    onSeason: boolean = true;

    @IsArray()
    @IsOptional()
    recipes: RecipeToIngredient[];
}
