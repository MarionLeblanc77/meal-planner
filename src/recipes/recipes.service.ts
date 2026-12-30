
import { ILike, Repository } from 'typeorm';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Recipe } from './entities/recipe.entity.js';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { PartialRecipeDto } from './dto/partial-recipe.dto.js';
import { SearchRecipeDto } from './dto/search-recipe.dto.js';
import { RecipeToIngredient } from './entities/recipe-ingredient.entity.js';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe)
    private readonly recipeRepository: Repository<Recipe>,
  ) {}

  async create(createRecipeDto: CreateRecipeDto): Promise<Recipe> {
    const { ingredients, ...recipeFields } = createRecipeDto;

    const result = await this.recipeRepository.manager.transaction(async (manager) => {
      const recipeRepository = manager.getRepository(Recipe);
      const recipeToIngredientRepository = manager.getRepository(RecipeToIngredient);
      const ingredientRepository = manager.getRepository(Ingredient);

      const recipe = await recipeRepository.save(recipeFields);

      const recipeIngredients = await Promise.all(
        ingredients.map(async (item) => {
          let ingredient: Ingredient | null = null;

          if (item.ingredient.id) {
            ingredient = await ingredientRepository.findOneBy({
              id: item.ingredient.id,
            });

            if (!ingredient) {
              throw new NotFoundException(
                `Ingredient ${item.ingredient.id} not found`,
              );
            }
          } else {
            const name = item.ingredient.name?.trim();

            if (!name) {
              throw new BadRequestException(
                'Each recipe ingredient needs a name',
              );
            }

            ingredient = await ingredientRepository.findOneBy({ name });

            if (!ingredient) {
              ingredient = await ingredientRepository.save(
                ingredientRepository.create({
                  name,
                  onSeason: item.ingredient.onSeason ?? true,
                }),
              );
            }
          }

          return recipeToIngredientRepository.create({
            quantity: item.quantity,
            unit: item.unit,
            recipe,
            ingredient,
          });
        }),
      );

      await recipeToIngredientRepository.save(recipeIngredients);
      return recipe
    });

    return result
  }

  async findAll(): Promise<Recipe[]> {
    return await this.recipeRepository.find({
      order: {
        name: 'ASC',
      },
    });
  }
  
  async search(searchRecipeDto: SearchRecipeDto): Promise<Recipe[]> {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .leftJoinAndSelect('recipe.ingredients', 'recipe_to_ingredient')
      .leftJoinAndSelect('recipe.categories', 'category');

    const name = searchRecipeDto.name;
    if (name && name.trim() !== '') {
      query.where({ name: ILike(`%${name}%`) });
    }

    const seasonality = searchRecipeDto.seasonality;
    if (seasonality) {
        query.andWhere((qb) => {
          const offSeasonIngredient = qb
            .subQuery()
            .select('1')
            .from(Recipe, 'matchedRecipe')
            .innerJoin('matchedRecipe.ingredients', 'recipe_to_ingredient')
            .innerJoin('recipe_to_ingredient.ingredient', 'matchedIngredient')
            .where('matchedRecipe.id = recipe.id')
            .andWhere('matchedIngredient.onSeason = false')
            .getQuery();

          return `NOT EXISTS ${offSeasonIngredient}`;
      })
    }

    const ingredientIds = [...new Set(searchRecipeDto.ingredientIds ?? [])];
    const hasAllIngredients = searchRecipeDto.hasAllIngredients;
    if (ingredientIds.length > 0) {
      if (!hasAllIngredients) {
        query.andWhere('recipe_to_ingredient.ingredient_id IN (:...ingredientIds)', { ingredientIds })
      } else {
        query.andWhere((qb) => {
          const matchingRecipes = qb
            .subQuery()
            .select('matchedRecipe.id')
            .from(Recipe, 'matchedRecipe')
            .innerJoin('matchedRecipe.ingredients', 'recipe_to_ingredient', 'matchedIngredient')
            .where('matchedIngredient.ingredient_id IN (:...ingredientIds)')
            .groupBy('matchedRecipe.id')
            .having('COUNT(DISTINCT matchedIngredient.ingredient_id) = :ingredientCount')
            .getQuery();

          return `recipe.id IN ${matchingRecipes}`;
        })
        .setParameters({
          ingredientIds,
          ingredientCount: ingredientIds.length,
        })
      }
    }

    const categoryIds = [...new Set(searchRecipeDto.categoryIds ?? [])];
    const hasAllCategories = searchRecipeDto.hasAllCategories;
    if (categoryIds.length > 0) {
      if (!hasAllCategories) {
        query.andWhere('category.id IN (:...categoryIds)', { categoryIds })
      } else {
        query.andWhere((qb) => {
          const matchingRecipes = qb
            .subQuery()
            .select('matchedRecipe.id')
            .from(Recipe, 'matchedRecipe')
            .innerJoin('matchedRecipe.categories', 'matchedCategory')
            .where('matchedCategory.id IN (:...categoryIds)')
            .groupBy('matchedRecipe.id')
            .having('COUNT(DISTINCT matchedCategory.id) = :categoryCount')
            .getQuery();

          return `recipe.id IN ${matchingRecipes}`;
        })
        .setParameters({
          categoryIds,
          categoryCount: categoryIds.length,
        })
      }
    }

    return query.getMany();
  }

  async findOne(id: number): Promise<Recipe | null> {
    return await this.recipeRepository.findOne({
      where: { id },
      relations: { 
        ingredients: { ingredient: true }, 
        categories: true },
    });
  }

  async update(id: number, updateRecipeDto: PartialRecipeDto): Promise<Recipe> {
    const { ingredients, ...recipeFields } = updateRecipeDto;

    const result = await this.recipeRepository.manager.transaction(async (manager) => {
      const recipeRepository = manager.getRepository(Recipe);
      const ingredientRepository = manager.getRepository(Ingredient);
      const recipeToIngredientRepository =
        manager.getRepository(RecipeToIngredient);

      const recipe = await recipeRepository.findOneBy({ id });

      if (!recipe) {
        throw new NotFoundException(`Recipe ${id} not found`);
      }

      Object.assign(recipe, recipeFields);

      await recipeRepository.save(recipe);

      if (ingredients !== undefined) {
        await recipeToIngredientRepository.delete({
          recipe: { id },
        });

        const recipeIngredients: RecipeToIngredient[] = [];

        for (const item of ingredients) {
          let ingredientEntity: Ingredient | null = null;

          if (item.ingredient?.id) {
            ingredientEntity = await ingredientRepository.findOneBy({
              id: item.ingredient.id,
            });

            if (!ingredientEntity) {
              throw new NotFoundException(
                `Ingredient ${item.ingredient.id} not found`,
              );
            }
          } else {
            const name = item.ingredient?.name?.trim();

            if (!name) {
              throw new BadRequestException(
                'Each recipe ingredient needs a name',
              );
            }

            ingredientEntity = await ingredientRepository.findOneBy({ name });

            if (!ingredientEntity) {
              ingredientEntity = await ingredientRepository.save(
                ingredientRepository.create({
                  name,
                  onSeason: item.ingredient?.onSeason ?? true,
                }),
              );
            }
          }

          recipeIngredients.push(
            recipeToIngredientRepository.create({
              quantity: item.quantity,
              unit: item.unit,
              recipe,
              ingredient: ingredientEntity,
            }),
          );
        }

        if (recipeIngredients.length > 0) {
          await recipeToIngredientRepository.save(recipeIngredients);
        }
      }

      return recipe;
    });
    return result
  }

  async remove(id: number): Promise<void> {
    await this.recipeRepository.delete(id);
  }

  async searchSources(searchInput: string): Promise<{ name: string }[]> {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .select('recipe.originalSource', 'name')
      .where('recipe.originalSource like :name')
      .groupBy('recipe.originalSource')
      .setParameter('name', `%${searchInput}%`);
    return await query.getRawMany();
  }

  async findTop10Sources(): Promise<{ name: string }[]> {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .select('recipe.originalSource', 'name')
      .addSelect('COUNT(recipe.id)', 'sourceCount')
      .where('recipe.originalSource IS NOT NULL')
      .groupBy('recipe.originalSource')
      .orderBy('sourceCount', 'DESC')
      .limit(10)
    return await query.getRawMany();
  }
}
