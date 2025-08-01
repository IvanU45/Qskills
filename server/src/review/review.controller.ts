import { Body, Param, Controller, Post } from '@nestjs/common';
import { ReviewService } from './review.service';
import { Authorization } from 'src/auth/decorators/authorization.decorator';
import { Authorized } from 'src/auth/decorators/authorized.decorator';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Authorization()
  @Post(":id")
  getReview(@Body() payload: any, @Param('id') vacancyId : string, @Authorized("id") userId: string) {
    return this.reviewService.getReview(payload, vacancyId, userId)
  }
}
