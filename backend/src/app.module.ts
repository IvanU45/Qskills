import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VacanciesModule } from './vacancies/vacancies.module';
import { InterviewsModule } from './interviews/interviews.module';
import { PrismaModule } from './prisma/prisma.module';
import { ReviewModule } from './review/review.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule} from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}), PrismaModule, VacanciesModule, InterviewsModule, ReviewModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
