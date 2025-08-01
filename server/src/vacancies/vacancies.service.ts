import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class VacanciesService {
    constructor(private readonly prisma:PrismaService) {}

    getAll() {
        return this.prisma.vacancies.findMany()
    }
}
