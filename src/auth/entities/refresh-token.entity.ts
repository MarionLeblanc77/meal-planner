import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, type Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

@Entity()
export class RefreshToken {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { unique: true, length: 64})
  refreshTokenHash: string;

  @Column()
  expiresAt: Date;
    
  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.refreshTokens)
  user: Relation<User>
}
