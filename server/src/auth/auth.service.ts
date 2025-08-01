import { ConflictException, Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { hash, verify } from "argon2";
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from './interfaces/jwt.interface';
import type { Request, Response } from 'express';
import { isDev } from 'src/utils/is-dev.util';

@Injectable()
export class AuthService {
    private readonly JWT_SECRET: string;
    private readonly JWT_ACCESS_TOKEN_TTL: string;
    private readonly JWT_REFRESH_TOKEN_TTL: string;

    private readonly COOKIE_DOMAIN: string

    constructor(private readonly prisma:PrismaService, 
                private readonly configService: ConfigService,
                private readonly jwtService: JwtService) {
                    this.JWT_SECRET = configService.getOrThrow<string>("JWT_SECRET")
                    this.JWT_ACCESS_TOKEN_TTL = configService.getOrThrow<string>("JWT_ACCESS_TOKEN_TTL")
                    this.JWT_REFRESH_TOKEN_TTL = configService.getOrThrow<string>("JWT_REFRESH_TOKEN_TTL")
                    this.COOKIE_DOMAIN = configService.getOrThrow<string>("COOKIE_DOMAIN")
                }

    async createUser(res: Response, payload: any) {
        const existEmail = await this.prisma.user.findUnique({
            where: {
                email: payload.email
            }
        })
        if (existEmail) {
            throw new ConflictException("Пользователь с такой почтой уже зарегестрирован")
        }

        const existName = await this.prisma.user.findUnique({
            where: {
                name: payload.name
            }
        })
        if (existName) {
            throw new ConflictException("Пользователь с таким именем уже зарегестрирован")
        }
        const user = await this.prisma.user.create({
            data: {
                email: payload.email,
                password: await hash(payload.password),
                name: payload.name,
            }
        })

        return this.auth(res, user.id)
    }

    private auth(res: Response, id: number) {
        const {accessToken, refreshToken} = this.generateTokens(id)
        this.setCookie(res, refreshToken, new Date(Date.now() + 1000*60*60*24*7))

        return {accessToken}
    }

    private generateTokens(id: number) {
        const payload:JwtPayload = {id}

        const accessToken = this.jwtService.sign(payload, {
            expiresIn: this.JWT_ACCESS_TOKEN_TTL
        })
        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: this.JWT_REFRESH_TOKEN_TTL
        })

        return {
            accessToken, 
            refreshToken
        }
    }

    async login(res: Response, payload: any) {
        const user = await this.prisma.user.findUnique({
            where: {
                email: payload.login
            },
            select : {
                id: true,
                password: true
            }
            })
        if (!user) {
            throw new NotFoundException("Пользователь не найден")
        }

        const isValidPassword = await verify(user.password, payload.password)

        if (!isValidPassword) {
            throw new NotFoundException("Пользователь не найден")
        }

        return this.auth(res, user.id)
    }

    async getResultsByUserId (id: number) {
        const results = this.prisma.results.findMany({
            where : {
                userId: id
            },
            select: {
                result: true,
                date: true,
                vacancy: {
                    select: {
                        name: true,
                        description: true
                    }
                }
            }
        })

    if (!results) {
        throw new Error('Результатов не найдено');
    }

    return results;
    }

    async refresh(req: Request, res: Response) {
        const refreshToken = req.cookies["refreshToken"]
        
        if (!refreshToken) {
            throw new UnauthorizedException("Недействительный токен")
        }

        const payload: JwtPayload = await this.jwtService.verifyAsync(refreshToken)

        if(payload) {
            const user = await this.prisma.user.findUnique({
                where: {
                    id: payload.id
                },
                select: {
                    id: true
                }
            })

            if(!user) {
                throw new NotFoundException("Пользователь не найден")
            }

            return this.auth(res, user.id)
        }
    }

    async logout(res: Response) {
        this.setCookie(res, "RefreshToken", new Date(0))
        return true
    }

    async validate (id: number) {
        const user = await this.prisma.user.findUnique({
            where: {
                id
            }
        })

        if(!user) {
            throw new NotFoundException("Пользователь не найден")
        }

        return user
    }

    private setCookie(res: Response, value: string, expires: Date) {
        res.cookie("refreshToken", value, {
            httpOnly: true,
            domain: this.COOKIE_DOMAIN,
            expires,
            secure: !isDev(this.configService),
            sameSite: !isDev(this.configService) ? "none" : "lax"
        })
    }
}
