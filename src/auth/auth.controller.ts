import { Controller, Cookies, Request, Res, Post, UseGuards, Get, UnauthorizedException, Body } from '@nestjs/common';
import { LocalAuthGuard } from './local-auth.guard.js';
import { AuthService } from './auth.service.js';
import { SkipAuth } from '../constants.js';
import type { Response } from 'express';
import { CreateUserDto } from '../users/dto/create-user.dto.js';

@SkipAuth()
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
  ) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(
    @Request() req: any, 
    @Res({ passthrough: true }) res: Response
  ) {
    const tokens = await this.authService.login(req.user);
    res.cookie('refresh_token', tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.ENVIRONMENT !== 'dev',
      sameSite: 'lax',
      path: '/auth',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    return { access_token: tokens.access_token, userEmail: req.user.email}
  }

  @Post('register')
  async register(
    @Body() body: CreateUserDto, 
    @Res({ passthrough: true }) res: Response
  ) {
    const newUser = await this.authService.register(body);

    const tokens = await this.authService.login(newUser);
    res.cookie('refresh_token', tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.ENVIRONMENT !== 'dev',
      sameSite: 'lax',
      path: '/auth',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    return { access_token: tokens.access_token, userEmail: newUser.email}
  }

  @Post('logout')
  async logout(@Request() req: any) {
    await new Promise<void>((resolve, reject) =>
      req.logout((err: any) => (err ? reject(err) : resolve())),
    );
  }

  @Get('refresh-token')
  async refreshToken(
    @Cookies('refresh_token') refreshToken : string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }
    const tokens = await this.authService.refreshToken(refreshToken);
    res.cookie('refresh_token', tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.ENVIRONMENT !== 'dev',
      sameSite: 'lax',
      path: '/auth',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return { access_token: tokens.access_token };
  }
}
