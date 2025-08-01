import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class InterviewsService {
    private readonly AI_MODEL: string
    private readonly AI_API_KEY: string

    constructor(private readonly prisma: PrismaService,
                private readonly configService: ConfigService
    ) {
        this.AI_MODEL = configService.getOrThrow<string>("AI_MODEL")
        this.AI_API_KEY = configService.getOrThrow<string>("AI_API_KEY")
    }

    async interview (id: number) {
        const vacancy = await this.prisma.vacancies.findUnique({where: {id: id}})
        const promt = `Ты собеседуешь кандидата на вакансию ${vacancy?.name} разработчик. 
                        Задай 10 вопросов. Вопросы могут быть технические, поведенческие, кейсовые. 
                        Максимальная длинна вопроса 5 строк. Не должно быть расплывчатых вопросов, 
                        например "Какие проекты вы разрабатывали?"
                        Твой ответ должен содержать только список вопросов в формате json.
                        json должен содержать только вопросы (question: "текст вопроса")
                        `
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
        let questions = content?.choices?.[0]?.message?.content ?? null
        questions = questions.replace(/[\\\n]/g, '').replace("```json", '').replace("```", "")
        let jsonData = JSON.parse(questions)
        return jsonData
    }
}
