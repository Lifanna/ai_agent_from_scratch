import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,

    max: 3,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000
});


// Получение списка таблиц

export async function getTables() {

    const result = await pool.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        ORDER BY table_name
    `);

    return {
        success: true,
        tables: result.rows.map(
            row => row.table_name
        )
    };
}


// Получение структуры таблицы

export async function describeTable(args) {

    const { table_name } = args;

    const result = await pool.query(`
        SELECT
            column_name,
            data_type,
            is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = $1
        ORDER BY ordinal_position
    `, [table_name]);

    return {
        success: true,
        table: table_name,
        columns: result.rows
    };
}


// Выполнение SQL-запроса

export async function executeQuery(args) {

    const { sql } = args;

    if (typeof sql !== 'string') {
        throw new Error('SQL must be a string');
    }

    const query = sql.trim().replace(/;$/, '');

    if (!/^SELECT\b/i.test(query)) {
        throw new Error(
            'Разрешены только SELECT-запросы'
        );
    }

    if (query.includes(';')) {
        throw new Error(
            'Разрешен только один SQL-запрос'
        );
    }

    const client = await pool.connect();

    try {

        await client.query('BEGIN READ ONLY');

        const result = await client.query({
            text: `
                SELECT *
                FROM (${query}) AS agent_result
                LIMIT 50
            `,
            queryMode: 'extended'
        });

        await client.query('COMMIT');

        return {
            success: true,
            columns: result.fields.map(
                field => field.name
            ),
            rowCount: result.rows.length,
            rows: result.rows
        };

    } catch (error) {

        await client.query('ROLLBACK');
        throw error;

    } finally {

        client.release();
    }
}