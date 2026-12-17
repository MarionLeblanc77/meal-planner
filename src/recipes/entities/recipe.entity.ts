import { Entity, Column, PrimaryGeneratedColumn, DeleteDateColumn, UpdateDateColumn, CreateDateColumn, ManyToMany, JoinTable, OneToMany } from 'typeorm';
import { Ingredient } from '../../ingredients/entities/ingredient.entity.js';
import { Category } from '../../categories/entities/category.entity.js';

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

  @ManyToMany(() => Ingredient, (ingredient) => ingredient.recipes, { cascade: ['insert'] })
  @JoinTable()
  ingredients: Ingredient[];

  @ManyToMany(() => Category, (category) => category.recipes, { cascade: ['insert'] })
  @JoinTable()
  categories: Category[];

  @Column("int")
  status: number;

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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
