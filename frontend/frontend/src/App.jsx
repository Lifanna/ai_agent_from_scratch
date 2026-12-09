import { useState } from 'react';

import {
    Bot,
    Send,
    FileSpreadsheet,
    Download,
    LoaderCircle
} from 'lucide-react';

import './App.css';

const API_URL = 'http://localhost:3000';

function App() {

    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    async function sendMessage(event) {

        event.preventDefault();

        if (!input.trim() || loading) return;

        const userMessage = input;

        setMessages(previous => [
            ...previous,
            {
                role: 'user',
                content: userMessage
            }
        ]);

        setInput('');
        setLoading(true);

        try {

            const response = await fetch(
                `${API_URL}/api/chat`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        message: userMessage
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content: data.answer,
                    tools: data.executedTools,
                    files: data.files
                }
            ]);

        } catch (error) {

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content: `Ошибка: ${error.message}`
                }
            ]);

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className="app">

            <header>
                <Bot size={32} />

                <div>
                    <h2>Local AI Agent</h2>
                    <span>Qwen3 4B · Ollama</span>
                </div>
            </header>

            <main className="messages">

                {messages.length === 0 && (
                    <div className="welcome">
                        <Bot size={64} />

                        <h1>Чем могу помочь?</h1>

                        <p>
                            Создавай Excel-отчеты
                            с помощью локального ИИ
                        </p>
                    </div>
                )}

                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`message ${message.role}`}
                    >

                        <div className="message-content">

                            <p>{message.content}</p>

                            {message.tools?.map((tool, i) => (
                                <div
                                    className="tool"
                                    key={i}
                                >
                                    {tool.result?.success
                                        ? '✓'
                                        : '✕'} {tool.name}
                                </div>
                            ))}

                            {message.files?.map((file, i) => (
                                <a
                                    className="file"
                                    key={i}
                                    href={
                                        API_URL +
                                        file.downloadUrl
                                    }
                                    download
                                >
                                    <FileSpreadsheet />

                                    <div>
                                        <strong>
                                            {file.title}
                                        </strong>

                                        <small>
                                            Excel · .xlsx
                                        </small>
                                    </div>

                                    <Download />
                                </a>
                            ))}

                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="loading">
                        <LoaderCircle className="spinner" />
                        Агент выполняет запрос...
                    </div>
                )}

            </main>

            <form onSubmit={sendMessage}>

                <input
                    value={input}
                    onChange={event =>
                        setInput(event.target.value)
                    }
                    placeholder="Введите сообщение..."
                />

                <button disabled={loading}>
                    <Send size={20} />
                </button>

            </form>

        </div>
    );
}

export default App;