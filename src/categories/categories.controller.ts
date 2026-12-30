import { Controller, Get, Post, Body, Param, Delete, NotFoundException, ParseIntPipe } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { PartialCategoryDto } from './dto/partial-category.dto.js';
import { Category } from './entities/category.entity.js';
import { GetUserId } from '../users/user.decorator.js';

//TODO: add exception handling and validation for the controller methods
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto, @GetUserId() userId: number) : Promise< Category>  {
    return this.categoriesService.create(createCategoryDto, userId);
  }

  @Get()
  async findAll(@GetUserId() userId: number) : Promise< Category[]>  {
    return await this.categoriesService.findAll(userId);
  }
  
  @Post('search')
  async search(@Body() searchCategoryDto: PartialCategoryDto, @GetUserId() userId: number) : Promise<Category[]>  {
    return this.categoriesService.search(searchCategoryDto, userId);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise< Category>  {
    const category = await this.categoriesService.findOne(+id, userId);
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }
    return category;
  }

  // TODO : see if it is interesting to use @Put instead of @Post if frontend updates to smt that can differentiate
  @Post(':id/edit')
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateCategoryDto: PartialCategoryDto, @GetUserId() userId: number): Promise<{ statusCode: number; url: string; }> {
    await this.categoriesService.update(id, updateCategoryDto, userId);
    return { statusCode: 301, url: '/categories/' + id }; 
  }

  @Delete(':id/delete')
  async remove(@Param('id', ParseIntPipe) id: number, @GetUserId() userId: number) : Promise<void> {
    return this.categoriesService.remove(id, userId);
  }
}
