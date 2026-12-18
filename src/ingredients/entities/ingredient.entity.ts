import { Entity, Column, PrimaryGeneratedColumn, DeleteDateColumn, UpdateDateColumn, CreateDateColumn, ManyToMany, OneToMany } from 'typeorm';
import { RecipeToIngredient } from '../../recipes/entities/recipe-ingredient.entity.js';

@Entity()
export class Ingredient {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { length: 255, unique: true })
  name: string;
  
  @Column("boolean")  
  onSeason: boolean;

  @OneToMany(() => RecipeToIngredient, (recipeIngredient) => recipeIngredient.ingredient)
  recipes: RecipeToIngredient[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
