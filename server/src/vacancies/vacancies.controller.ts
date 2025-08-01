import { Controller, Get, Param, RequestTimeoutException } from '@nestjs/common';
import { VacanciesService } from './vacancies.service';

@Controller('vacancies')
export class VacanciesController {
  constructor(private readonly vacanciesService: VacanciesService) {}

  @Get("")
  getVacancies() {
    return this.vacanciesService.getAll()
  }
}
