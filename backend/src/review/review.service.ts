import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ReviewService {
    private readonly AI_MODEL: string
    private readonly AI_API_KEY: string

    constructor(private readonly prisma:PrismaService,
                private readonly configService: ConfigService
    ) {
        this.AI_MODEL = configService.getOrThrow<string>("AI_MODEL")
        this.AI_API_KEY = configService.getOrThrow<string>("AI_API_KEY")
    }

    async getReview (payload: any, vacancyId: string, userId: string) {
        const vacancy = await this.prisma.vacancies.findUnique({where: {id: Number(vacancyId)}})
        const promt = `Ты собеседуешь кандидата на вакансию ${vacancy?.name} разработчик. 
                        Ты задал 10 вопрос и получил на них ответы. 
                        Вопросы и ответы на них:
                        ${JSON.stringify(payload)}
                        Оцени каждый ответ от 0 до 100.
                        И если это необходимо дай краткий комментарий ответа и рекомендацию по улучшению.
                        Твой ответ должен содержать только json.
                        Json должен иметь структуру [{question: "вопрос", answer "ответ", "mark "оценка", rewiew: "комментарий и рекомендация"},...]`
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.AI_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": this.AI_MODEL,
                "messages": [
                {     
                "role": "user",
                "content": promt
                }
                ]
            })
        });
        const content = await response.json()
        let review = content?.choices?.[0]?.message?.content ?? null
        review = review.replace(/[\\\n]/g, '').replace("```json", '').replace("```", "")
        let jsonData = JSON.parse(review)
        await this.prisma.results.create({
            data: {
                userId: Number(userId),
                result: jsonData,
                vacancyId: Number(vacancyId)
            },
        })
    }  
}

