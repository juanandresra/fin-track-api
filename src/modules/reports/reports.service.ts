import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Parser } from 'json2csv'; // para exportar CSV (yarn add json2csv)

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getSummary(userId: number, startDate?: string, endDate?: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date:
          startDate && endDate
            ? {
                gte: new Date(startDate),
                lte: new Date(endDate),
              }
            : undefined,
      },
    });

    const income = transactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);

    const byCategoryMap = new Map<string, number>();
    for (const t of transactions) {
      if (!t.category) continue; // ignora si no hay categoría
      const prev = byCategoryMap.get(t.category) ?? 0;
      byCategoryMap.set(t.category, prev + t.amount);
    }

    const byCategory = Array.from(byCategoryMap.entries()).map(
      ([category, amount]) => ({
        category,
        amount,
      }),
    );

    return {
      income,
      expense,
      balance: income - expense,
      byCategory,
    };
  }

  async exportCSV(userId: number, startDate?: string, endDate?: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date:
          startDate && endDate
            ? {
                gte: new Date(startDate),
                lte: new Date(endDate),
              }
            : undefined,
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const parser = new Parser({
      fields: ['id', 'amount', 'type', 'category', 'date'],
    });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return parser.parse(transactions);
  }
}
