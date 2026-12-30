import { Controller, Get, Post, Body, Param, Delete, NotFoundException, ParseIntPipe } from '@nestjs/common';
import { IngredientsService } from './ingredients.service.js';
import { CreateIngredientDto } from './dto/create-ingredient.dto.js';
import { PartialIngredientDto } from './dto/partial-ingredient.dto.js';
import { Ingredient } from './entities/ingredient.entity.js';
import { SearchIngredientDto } from './dto/search-ingredient.dto.js';
import { GetUserId } from '../users/user.decorator.js';

//TODO: add exception handling and validation for the controller methods
@Controller('ingredients')
export class IngredientsController {
  constructor(private readonly ingredientsService: IngredientsService) {}

  @Post()
  async create(@Body() createIngredientDto: CreateIngredientDto, @GetUserId() userId: number) : Promise< Ingredient> {
    return await this.ingredientsService.create(createIngredientDto, userId);
  }

  @Get()
  async findAll(@GetUserId() userId: number) : Promise<Ingredient[]>  {
    return await this.ingredientsService.findAll(userId);
  }

  @Post('search')
  async search(@Body() searchIngredientDto: SearchIngredientDto, @GetUserId() userId: number) : Promise<Ingredient[]>  {
    return this.ingredientsService.search(searchIngredientDto, userId);
  }

  @Post('search/top10-not-selected')
  async findTop10NotSelected(@Body() ingredients: Ingredient[], @GetUserId() userId: number) : Promise<Ingredient[]>  {
    return this.ingredientsService.findTop10NotSelected(ingredients, userId);
  }
  
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise<Ingredient> {
    const ingredient = await this.ingredientsService.findOne(id, userId);
    if (!ingredient) {
      throw new NotFoundException(`Ingredient #${id} not found`);
    }
    return ingredient;
  }

  // TODO : see if it is interesting to use @Put instead of @Post if frontend updates to smt that can differentiate
  @Post(':id/edit')
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateIngredientDto: PartialIngredientDto, @GetUserId() userId: number) : Promise<{ statusCode: number; url: string; }> {
    await this.ingredientsService.update(id, updateIngredientDto, userId);
    return { statusCode: 301, url: '/ingredients/' + id };
  }

  @Delete(':id/delete')
  async remove(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise<void>  {
    return this.ingredientsService.remove(id, userId);
  }
}
