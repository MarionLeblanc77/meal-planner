import { Entity, Column, PrimaryGeneratedColumn, OneToMany, type Relation } from 'typeorm';
import { RefreshToken } from '../../auth/entities/refresh-token.entity.js';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("varchar", { length: 255, unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.user)
  refreshToken: Relation<RefreshToken[]>
}
