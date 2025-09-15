import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateTransactionDto,
  TransactionType,
} from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateTransactionDto, userId: number) {
    return this.prisma.transaction.create({ data: { ...data, userId } });
  }

  async findAll(
    userId: number,
    type?: string,
    startDate?: string,
    endDate?: string,
  ) {
    return this.prisma.transaction.findMany({
      where: {
        userId,
        type: type ? (type as TransactionType) : undefined, // 👈 convierte string a enum
        date:
          startDate && endDate
            ? {
                gte: new Date(startDate),
                lte: new Date(endDate),
              }
            : undefined,
      },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: number) {
    return this.prisma.transaction.findUnique({ where: { id } });
  }

  async update(id: number, data: UpdateTransactionDto) {
    return this.prisma.transaction.update({ where: { id }, data });
  }

  async remove(id: number) {
    return this.prisma.transaction.delete({ where: { id } });
  }
}
