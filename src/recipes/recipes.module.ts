import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecipesController } from './recipes.controller.js';
import { RecipesService } from './recipes.service.js';
import { Recipe } from './entities/recipe.entity.js';
import { RecipeToIngredient } from './entities/recipe-ingredient.entity.js';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, RecipeToIngredient, Ingredient])],
  providers: [RecipesService],
  controllers: [RecipesController],
})

export class RecipesModule {}