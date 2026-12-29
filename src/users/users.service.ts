import { Equal, Raw, Repository } from 'typeorm';
import * as bcrypt from "bcrypt";
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js'
import { CreateUserDto } from './dto/create-user.dto.js';
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOneBy({ email })
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const hash = await bcrypt.hash(createUserDto.password, 10);
    return await this.userRepository.save({email: createUserDto.email, password: hash});
  }

  async findValidRefreshToken(user: User): Promise<RefreshToken[]> {
    const query = this.refreshTokenRepository
      .createQueryBuilder('refreshToken')
      .innerJoin("refreshToken.user", "user")
      .where({'user.id': Equal(user.id)})
      .andWhere({'expiresAt': Raw((alias) => `${alias} > NOW()`)})
    return query.getMany()
  }
}