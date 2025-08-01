import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Request, Response } from 'express';
import { Authorization } from './decorators/authorization.decorator';
import { Authorized } from './decorators/authorized.decorator';
import { User } from 'generated/prisma';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  createUser(
    @Res({passthrough: true}) res: Response, 
    @Body() payload: any) {
    return this.authService.createUser(res, payload)
  }

  @Post("login")
  loginUser(
    @Res({passthrough: true}) res: Response, 
    @Body() payload: any) {
    return this.authService.login(res, payload)
  }

  @Post("refresh")
  refresh(
    @Res({passthrough: true}) res: Response, 
    @Req() req: Request) {
    return this.authService.refresh(req, res)
  }

  @Post("logout")
  logout(
    @Res({passthrough: true}) res: Response, 
    ) {
    return this.authService.logout(res)
  }

  @Authorization()
  @Get("me")
  async me(@Authorized("id") id: number) {
    return this.authService.getResultsByUserId(id)
  }
}
