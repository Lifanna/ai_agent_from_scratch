import { createExcel } from './excel.tool.js';

export const tools = [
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
    }
];

export const toolHandlers = new Map([
    ['create_excel', createExcel]
]);
