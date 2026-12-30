import { ILike, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { PartialCategoryDto } from './dto/partial-category.dto.js';

@Injectable()
export class CategoriesService {
   constructor(
      @InjectRepository(Category)
      private readonly categoryRepository: Repository<Category>,
    ) {}
    
  async create(createCategoryDto: CreateCategoryDto, userId: number): Promise<Category> {
    return await this.categoryRepository.save(this.categoryRepository.create(
      {
        ...createCategoryDto,
        user: { id: userId }
      }
    ));
  }

  async findAll(userId: number): Promise<Category[]>  {
    return await this.categoryRepository.find({
      where: { user: { id: userId } },
      order: {
        name: 'ASC',
      },
    });
  }
  
  async search(searchCategoryDto: PartialCategoryDto, userId: number): Promise<Category[]> {
    return await this.categoryRepository.findBy({ 
      name: ILike(`%${searchCategoryDto.name}%`),
      user: { id: userId }
    });
  }

  async findOne(id: number, userId: number): Promise<Category | null> {
    return await this.categoryRepository.findOneBy({ 
      id, 
      user: { id: userId } 
    });
  }

  async update(id: number, updateCategoryDto: PartialCategoryDto, userId: number): Promise<void> {
    await this.categoryRepository.update({ id, user: {id: userId }}, updateCategoryDto, );
  }

  async remove(id: number, userId: number): Promise<void> {
    await this.categoryRepository.delete({id, user: {id: userId}});
  }
}
