import * as bcrypt from "bcrypt";
import { createHash, randomBytes } from "crypto";
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/entities/user.entity.js';
import { RefreshToken } from "./entities/refresh-token.entity.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateUserDto } from "../users/dto/create-user.dto.js";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user) {
      const passwordsMatch = await bcrypt.compare(password, user.password);
        if (passwordsMatch) {
          const { password, ...result } = user;
          return result;
        }
    }
    return null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id };
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: "15m",
    });
    const newRefreshToken = randomBytes(32).toString("hex");
    const newRefreshTokenHash = createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");

    await this.refreshTokenRepository.save({
      refreshTokenHash: newRefreshTokenHash,
      user,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    })
    return { access_token: accessToken, refresh_token: newRefreshToken };
  }

  async register(user: CreateUserDto) {
    const existingUser = await this.usersService.findByEmail(user.email)
    if (existingUser) {
      throw new ConflictException(`A user with this email already exists.`);
    } else { 
      const newUser = await this.usersService.create(user);
      return newUser;
    };
  }

  async refreshToken(refreshToken: string) {
    const refreshTokenHash = createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    let storedToken = await this.refreshTokenRepository.findOne({
      where: { refreshTokenHash: refreshTokenHash },
      relations: { user: true },
    });

    if (!storedToken || storedToken.expiresAt <= new Date()) {
      throw new UnauthorizedException();
    }
    const newRefreshToken = randomBytes(32).toString("hex");
    const newRrefreshTokenHash = createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");

    const result = await this.refreshTokenRepository.manager.transaction(async (manager) => {
      const refreshTokenRepository = manager.getRepository(RefreshToken);
       await refreshTokenRepository.update(storedToken, {
        refreshTokenHash: newRrefreshTokenHash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      })
      return newRefreshToken
    })
    const user = storedToken.user;
    const payload = { email: user.email, sub: user.id };
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: "15m",
    });
    return { access_token: accessToken, refresh_token: result };
  }

}