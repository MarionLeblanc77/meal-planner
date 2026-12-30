
import { ILike, Repository } from 'typeorm';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Recipe } from './entities/recipe.entity.js';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { PartialRecipeDto } from './dto/partial-recipe.dto.js';
import { SearchRecipeDto } from './dto/search-recipe.dto.js';
import { RecipeToIngredient } from './entities/recipe-ingredient.entity.js';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';
import { Category } from '../categories/entities/category.entity.js';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe)
    private readonly recipeRepository: Repository<Recipe>,
  ) {}

  async create(createRecipeDto: CreateRecipeDto, userId: number): Promise<Recipe> {
    const { ingredients, categories, ...recipeFields } = createRecipeDto;

    const result = await this.recipeRepository.manager.transaction(async (manager) => {
      const recipeRepository = manager.getRepository(Recipe);
      const recipeToIngredientRepository = manager.getRepository(RecipeToIngredient);
      const ingredientRepository = manager.getRepository(Ingredient);
      const categoryRepository = manager.getRepository(Category);

      const recipe = await recipeRepository.save(

        recipeRepository.create({
          ...recipeFields,
          user: { id: userId}
        })
      );

      const recipeIngredients = await Promise.all(
        (ingredients ?? []).map(async (item) => {
          let ingredient: Ingredient | null = null;

          if (item.ingredient.id) {
            ingredient = await ingredientRepository.findOneBy({
              id: item.ingredient.id,
              user: { id: userId }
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

            ingredient = await ingredientRepository.findOneBy({ name, user: { id: userId } });

            if (!ingredient) {
              ingredient = await ingredientRepository.save(
                ingredientRepository.create({
                  name,
                  onSeason: item.ingredient.onSeason ?? true,
                  user: { id: userId }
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

      const recipeCategories = await Promise.all(
        (categories ?? []).map(async (item) => {
          const name = item.name?.trim();
          if (!name) {
            throw new BadRequestException('Each recipe category needs a name');
          }
          const existingCategory = await categoryRepository.findOneBy({
            // TODO? : find a way to search with id ?
            name,
            user: { id: userId }
          });

          return existingCategory ?? categoryRepository.save(
            categoryRepository.create({
              name,
              user: { id: userId }
            }),
          );
        })
      );

      recipe.categories = recipeCategories;
      await recipeRepository.save(recipe);
      await recipeToIngredientRepository.save(recipeIngredients);

      return recipe
    });

    return result
  }

  async findAll(userId: number): Promise<Recipe[]> {
    return await this.recipeRepository.find({
      where: { user: { id: userId } },
      order: {
        name: 'ASC',
      },
    });
  }
  
  async search(searchRecipeDto: SearchRecipeDto, userId: number): Promise<Recipe[]> {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .leftJoinAndSelect('recipe.ingredients', 'recipe_to_ingredient')
      .leftJoinAndSelect('recipe.categories', 'category')
      .innerJoinAndSelect('recipe.user', 'user')
      .andWhere("user.id = :userId", { userId });

    const name = searchRecipeDto.name;
    if (name && name.trim() !== '') {
      query.andWhere({ name: ILike(`%${name}%`) });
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
            .andWhere('matchedRecipe.id = recipe.id')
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
            .andWhere('matchedIngredient.ingredient_id IN (:...ingredientIds)')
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
            .andWhere('matchedCategory.id IN (:...categoryIds)')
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

  async findOne(id: number, userId: number): Promise<Recipe | null> {
    return await this.recipeRepository.findOne({
      where:{ 
        id ,
        user: { id: userId }
      },
      relations: { 
        ingredients: { ingredient: true }, 
        categories: true },
    });
  }

  async update(id: number, updateRecipeDto: PartialRecipeDto, userId: number): Promise<Recipe> {
    const { ingredients, categories, ...recipeFields } = updateRecipeDto;

    const result = await this.recipeRepository.manager.transaction(async (manager) => {
      const recipeRepository = manager.getRepository(Recipe);
      const ingredientRepository = manager.getRepository(Ingredient);
      const recipeToIngredientRepository = manager.getRepository(RecipeToIngredient);
      const categoryRepository = manager.getRepository(Category);

      const recipe = await recipeRepository.findOneBy({ id, user: { id: userId } });

      if (!recipe) {
        throw new NotFoundException(`Recipe ${id} not found`);
      }

      Object.assign(recipe, recipeFields);

      if (categories !== undefined) {
        const recipeCategories = await Promise.all(
          (categories).map(async (item) => {
            const name = item.name?.trim();
            if (!name) {
              throw new BadRequestException('Each recipe category needs a name');
            }
            const existingCategory = await categoryRepository.findOneBy({
              // TODO? : find a way to search with id ?
              name,
              user: { id: userId }
            });

            return existingCategory ?? categoryRepository.save(
              categoryRepository.create({
                name,
                user: { id: userId }
              }),
            );
          })
        );
        recipe.categories = recipeCategories;
      }

      await recipeRepository.save((
        recipeRepository.create({
          ...recipe,
          user: { id: userId }
        })));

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
              user: { id: userId }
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

            ingredientEntity = await ingredientRepository.findOneBy({ name, user: { id: userId }});

            if (!ingredientEntity) {
              ingredientEntity = await ingredientRepository.save(
                ingredientRepository.create({
                  name,
                  onSeason: item.ingredient?.onSeason ?? true,
                  user: { id: userId }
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

  async remove(id: number, userId: number): Promise<void> {
    await this.recipeRepository.delete({ id, user: { id: userId }});
  }

  async searchSources(searchInput: string, userId: number): Promise<{ name: string }[]> {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .innerJoinAndSelect('recipe.user', 'user')
      .andWhere("user.id = :userId", { userId })
      .select('recipe.originalSource', 'name')
      .andWhere('recipe.originalSource like :name')
      .groupBy('recipe.originalSource')
      .setParameter('name', `%${searchInput}%`);
    return await query.getRawMany();
  }

  async findTop10Sources(userId: number): Promise<{ name: string }[]> {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .innerJoinAndSelect('recipe.user', 'user')
      .andWhere("user.id = :userId", { userId })
      .select('recipe.originalSource', 'name')
      .addSelect('COUNT(recipe.id)', 'sourceCount')
      .andWhere('recipe.originalSource IS NOT NULL')
      .groupBy('recipe.originalSource')
      .orderBy('sourceCount', 'DESC')
      .limit(10)
    return await query.getRawMany();
  }
}
