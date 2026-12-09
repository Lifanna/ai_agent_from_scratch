import ExcelJS from 'exceljs';
import { mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { z } from 'zod';

const reportSchema = z.object({
    title: z.string().min(1).max(200),

    columns: z.array(
        z.string().min(1)
    ).min(1).max(30),

    rows: z.array(
        z.array(
            z.union([
                z.string(),
                z.number(),
                z.boolean(),
                z.null()
            ])
        )
    ).max(1000)
});

export async function createExcel(args) {

    const { title, columns, rows } =
        reportSchema.parse(args);

    if (rows.some(row => row.length !== columns.length)) {
        throw new Error('Количество ячеек не соответствует столбцам');
    }

    const workbook = new ExcelJS.Workbook();

    const worksheet = workbook.addWorksheet('Отчет');

    // Заголовок отчета
    worksheet.addRow([title]);

    worksheet.mergeCells(
        1, 1, 1, columns.length
    );

    worksheet.getRow(1).font = {
        bold: true,
        size: 16
    };

    worksheet.addRow([]);

    // Названия столбцов
    worksheet.addRow(columns);

    // Добавляем данные
    rows.forEach(row => {
        worksheet.addRow(row);
    });

    // Оформление заголовков
    worksheet.getRow(3).eachCell(cell => {
        cell.font = {
            bold: true,
            color: { argb: 'FFFFFFFF' }
        };

        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF2563EB' }
        };
    });

    // Ширина столбцов
    worksheet.columns.forEach(column => {
        column.width = 25;
    });

    worksheet.views = [
        { state: 'frozen', ySplit: 3 }
    ];

    const reportsDir = resolve('reports');

    await mkdir(reportsDir, {
        recursive: true
    });

    const filename = `${randomUUID()}.xlsx`;

    await workbook.xlsx.writeFile(
        resolve(reportsDir, filename)
    );

    return {
        success: true,
        filename: filename,
        title: title,
        rowsCount: rows.length,
        downloadUrl: `/reports/${filename}`
    };
}
