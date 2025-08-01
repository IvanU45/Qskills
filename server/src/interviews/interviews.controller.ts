import { Controller, Get, Param } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { Authorization } from 'src/auth/decorators/authorization.decorator';

@Controller('interviews')
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Authorization()
  @Get(":id")
  getInterview(@Param('id') id: string) {
    return this.interviewsService.interview(Number(id))
  }
}
