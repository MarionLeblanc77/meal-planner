import { Controller, Get, Post, Delete, Body, Param, NotFoundException, ParseIntPipe } from '@nestjs/common';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { PartialRecipeDto } from './dto/partial-recipe.dto.js';
import { Recipe } from './entities/recipe.entity.js';
import { RecipesService } from './recipes.service.js';
import { SearchRecipeDto } from './dto/search-recipe.dto.js';
import { GetUserId } from '../users/user.decorator.js';
import { User } from '../users/entities/user.entity.js';

//TODO: add exception handling and validation for the controller methods
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Post()
  async create(@Body() createRecipeDto: CreateRecipeDto, @GetUserId() userId: number) : Promise<Recipe['id']>  {
    return (await this.recipesService.create(createRecipeDto, userId)).id;
  }

  @Get()
  async findAll(@GetUserId() userId: number) : Promise<Recipe[]> {
    return await this.recipesService.findAll(userId);
  }
  
  @Post('search')
  async search(@Body() searchRecipeDto: SearchRecipeDto, @GetUserId() userId: number) : Promise<Recipe[]>  {
    return this.recipesService.search(searchRecipeDto, userId);
  }
  
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise<Recipe> {
    const recipe = await this.recipesService.findOne(id, userId);
    if (!recipe) {
      throw new NotFoundException(`Recipe #${id} not found`);
    } else { 
      return recipe 
    };
  }

  @Get('/:id/edit')
  async findOneToEdit(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise<{ recipe: Recipe | null }> {
    return { recipe : await this.recipesService.findOne(id, userId) };
  }

  // TODO : see if it is interesting to use @Put instead of @Post if frontend updates to smt that can differentiate
  @Post(':id/edit')
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateRecipeDto: PartialRecipeDto, @GetUserId() userId: number) : Promise<Recipe['id']> {
    return (await this.recipesService.update(id, updateRecipeDto, userId)).id;
  }

  @Delete(':id/delete')
  async remove(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise<void> {
    return this.recipesService.remove(id, userId);
  }
    
  @Post('sources/search')
  async searchSources(@Body() searchInput: { name: string }, @GetUserId() userId: number) : Promise<{ name: string }[]> {
    return this.recipesService.searchSources(searchInput.name, userId);
  }
    
  @Post('sources/search/top10')
  async findTop10Sources(@GetUserId() userId: number) : Promise<{ name: string }[]> {
    return this.recipesService.findTop10Sources(userId);
  }
}
