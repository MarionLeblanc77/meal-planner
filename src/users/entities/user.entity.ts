import { Entity, Column, PrimaryGeneratedColumn, OneToMany, type Relation } from 'typeorm';
import { RefreshToken } from '../../auth/entities/refresh-token.entity.js';
import { Recipe } from '../../recipes/entities/recipe.entity.js'
import { Ingredient } from '../../ingredients/entities/ingredient.entity.js';
import { Category } from '../../categories/entities/category.entity.js';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { length: 255, unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.user)
  refreshTokens: Relation<RefreshToken[]>

  @OneToMany(() => Recipe, (recipe) => recipe.user)
  recipes: Relation<Recipe[]>

  @OneToMany(() => Ingredient, (ingredient) => ingredient.user)
  ingredients: Relation<Ingredient[]>

  @OneToMany(() => Category, (category) => category.user)
  categories: Relation<Category[]>
}
