import { Ollama } from 'ollama';

import { SYSTEM_PROMPT } from './prompts.js';

import {
    tools,
    toolHandlers
} from '../tools/registry.js';

export async function runAgent(userMessage) {

    const ollama = new Ollama({
        host: process.env.OLLAMA_HOST
            || 'http://127.0.0.1:11434'
    });

    const messages = [
        {
            role: 'system',
            content: SYSTEM_PROMPT
        },
        {
            role: 'user',
            content: userMessage
        }
    ];

    const executedTools = [];
    const files = [];

    const MAX_ITERATIONS = 5;

    for (let i = 0; i < MAX_ITERATIONS; i++) {

        console.log(`Agent iteration: ${i + 1}`);

        const response = await ollama.chat({
            model: process.env.OLLAMA_MODEL
                || 'qwen3:4b',

            messages: messages,

            tools: tools,

            stream: false,

            think: false,

            options: {
                temperature: 0.1,
                num_ctx: 4096,
                num_predict: 2048
            }
        });

        const message = response.message;

        messages.push(message);

        // Если инструмент не нужен,
        // возвращаем обычный ответ
        if (!message.tool_calls?.length) {

            return {
                answer: message.content,
                executedTools,
                files
            };
        }

        // Выполняем инструменты
        for (const call of message.tool_calls) {

            const name = call.function.name;
            const args = call.function.arguments;

            console.log('Tool:', name);
            console.log('Arguments:', args);

            let result;

            const handler = toolHandlers.get(name);

            try {

                if (!handler) {
                    throw new Error(
                        'Unknown tool: ' + name
                    );
                }

                result = await handler(args);

                if (result.success && result.downloadUrl) {
                    files.push(result);
                }

            } catch (error) {

                result = {
                    success: false,
                    error: error.message
                };
            }

            executedTools.push({
                name,
                args,
                result
            });

            // Передаем результат инструмента
            // обратно нейросети
            messages.push({
                role: 'tool',
                tool_name: name,
                content: JSON.stringify(result)
            });
        }
    }

    return {
        answer: 'Достигнут лимит итераций агента.',
        executedTools,
        files
    };
}
