import { Entity, Column, PrimaryGeneratedColumn, ManyToMany, type Relation, ManyToOne, UpdateDateColumn, DeleteDateColumn, CreateDateColumn, Index } from 'typeorm';
import { Recipe } from '../../recipes/entities/recipe.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity()
@Index('UQ_category_user_name', ['user', 'name'], { unique: true })
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { length: 255 })
  name: string;

  @ManyToMany(() => Recipe, (recipe) => recipe.categories)
  recipes: Recipe[];
    
  @ManyToOne(() => User, (user) => user.categories)
  user: Relation<User>
  
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
