import {
    getTables,
    describeTable,
    executeQuery
} from './postgres.tool.js';
import {
    getMCPTools,
    callMCPTool
} from "../mcp/client.js";

import { createExcel } from './excel.tool.js';


export const tools = [

    // ==========================
    // EXCEL
    // ==========================

    {
        type: 'function',

        function: {
            name: 'create_excel',

            description:
                'Создает Excel файл с заголовком, столбцами и строками данных.',

            parameters: {
                type: 'object',

                properties: {
                    title: {
                        type: 'string',
                        description: 'Название отчета'
                    },

                    columns: {
                        type: 'array',
                        description: 'Названия столбцов',

                        items: {
                            type: 'string'
                        }
                    },

                    rows: {
                        type: 'array',
                        description: 'Строки таблицы',

                        items: {
                            type: 'array',

                            items: {
                                type: [
                                    'string',
                                    'number',
                                    'boolean',
                                    'null'
                                ]
                            }
                        }
                    }
                },

                required: [
                    'title',
                    'columns',
                    'rows'
                ]
            }
        }
    },

    // ==========================
    // POSTGRESQL: СПИСОК ТАБЛИЦ
    // ==========================

    {
        type: 'function',

        function: {
            name: 'get_tables',

            description:
                'Получает список доступных таблиц в базе данных PostgreSQL.',

            parameters: {
                type: 'object',

                properties: {},

                required: []
            }
        }
    },

    // ==========================
    // POSTGRESQL: СТРУКТУРА ТАБЛИЦЫ
    // ==========================

    {
        type: 'function',

        function: {
            name: 'describe_table',

            description:
                'Получает структуру таблицы PostgreSQL, названия столбцов и типы данных.',

            parameters: {
                type: 'object',

                properties: {
                    table_name: {
                        type: 'string',
                        description: 'Название таблицы PostgreSQL'
                    }
                },

                required: [
                    'table_name'
                ]
            }
        }
    },

    // ==========================
    // POSTGRESQL: SQL ЗАПРОС
    // ==========================

    {
        type: 'function',

        function: {
            name: 'execute_query',

            description:
                'Выполняет SELECT SQL-запрос к PostgreSQL. Возвращает названия столбцов и максимум 50 строк данных. Используется только для чтения данных.',

            parameters: {
                type: 'object',

                properties: {
                    sql: {
                        type: 'string',

                        description:
                            'Корректный SQL SELECT запрос. Используй реальные названия таблиц и столбцов.'
                    }
                },

                required: [
                    'sql'
                ]
            }
        }
    }
];


// ==========================
// РЕГИСТРАЦИЯ ОБРАБОТЧИКОВ
// ==========================

export const toolHandlers = new Map([
    ['create_excel', createExcel],
    ['get_tables', getTables],
    ['describe_table', describeTable],
    ['execute_query', executeQuery]
]);

export async function registerMCPTools() {

    const mcpTools = await getMCPTools();

    for (const tool of mcpTools) {

        const toolName = `paint_${tool.name}`;

        // Преобразуем MCP Tool в формат Ollama
        tools.push({
            type: "function",

            function: {
                name: toolName,

                description: tool.description,

                parameters: tool.inputSchema
            }
        });

        // Регистрируем обработчик инструмента
        toolHandlers.set(
            toolName,

            async (args) => {

                return await callMCPTool(
                    tool.name,
                    args
                );
            }
        );

        console.log(
            `MCP Tool registered: ${toolName}`
        );
    }
}
