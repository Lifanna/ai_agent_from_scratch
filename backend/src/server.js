import 'dotenv/config';

import express from 'express';
import cors from 'cors';

import { resolve } from 'node:path';

import chatRoutes from './routes/chat.routes.js';

const app = express();

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

// API агента
app.use('/api/chat', chatRoutes);

// Скачивание созданных файлов
app.use(
    '/reports',
    express.static(resolve('reports'))
);

// Проверка работоспособности
app.get('/health', (req, res) => {
    res.json({
        status: 'ok'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '127.0.0.1', () => {
    console.log(
        `Server: http://localhost:${PORT}`
    );
});
