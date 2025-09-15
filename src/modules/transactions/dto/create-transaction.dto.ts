import { IsNotEmpty, IsNumber, IsEnum, IsOptional, IsDateString } from 'class-validator';

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export class CreateTransactionDto {
  @IsNumber()
  amount: number;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsOptional()
  @IsNotEmpty()
  category?: string;

  @IsOptional()
  @IsDateString()
  date?: string; // ISO string
}
