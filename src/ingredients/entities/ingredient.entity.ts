import { Entity, Column, PrimaryGeneratedColumn, DeleteDateColumn, UpdateDateColumn, CreateDateColumn, OneToMany, type Relation, ManyToOne, Index } from 'typeorm';
import { RecipeToIngredient } from '../../recipes/entities/recipe-ingredient.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity()
@Index('UQ_ingredient_user_name', ['user', 'name'], { unique: true })
export class Ingredient {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { length: 255 })
  name: string;
  
  @Column("boolean")  
  onSeason: boolean;

  @OneToMany(() => RecipeToIngredient, (recipeIngredient) => recipeIngredient.ingredient)
  recipes: RecipeToIngredient[];
    
  @ManyToOne(() => User, (user) => user.ingredients)
  user: Relation<User>

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
