import { Entity, Column, PrimaryGeneratedColumn, DeleteDateColumn, UpdateDateColumn, CreateDateColumn, ManyToMany, JoinTable, OneToMany, type Relation, ManyToOne, Index } from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';
import { RecipeStatus } from '../dto/create-recipe.dto.js';
import { RecipeToIngredient } from './recipe-ingredient.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity()
export class Recipe {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { length: 255 })
  name: string;

  @Column("text", { nullable: true })
  instructions?: string;

  @Column("int", { nullable: true })
  basePortions?: number;

  @Column({
    type: 'enum',
    enum: RecipeStatus,
    default: RecipeStatus.Totry
  })
  status: RecipeStatus;

  @Column("varchar", { length: 255, nullable: true })
  originalSource?: string;

  @Column("int", { nullable: true })
  ovenTemperatureCelsius?: number;  
  
  @Column("text", { nullable: true })
  ovenMode?: string;

  @Column("int", { nullable: true })
  cookMinutes?: number;

  @Column("int", { nullable: true })
  totalMinutes?: number;
  
  @Column("text", { nullable: true })
  comments?: string;
  
  @Column("text", { nullable: true })
  importedIngredients?: string;

  @OneToMany(() => RecipeToIngredient, (recipeIngredient) => recipeIngredient.recipe, { cascade: ['insert'] })
  ingredients: RecipeToIngredient[];

  @ManyToMany(() => Category, (category) => category.recipes, { cascade: ['insert'] })
  @JoinTable()
  categories: Category[];
  
  @ManyToOne(() => User, (user) => user.recipes)
  user: Relation<User>

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
