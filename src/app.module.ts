import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { ReportsModule } from './modules/reports/reports.module';

@Module({
  imports: [AuthModule, UsersModule, TransactionsModule, ReportsModule],
  controllers: [],
  providers: [AppService],
})
export class AppModule {}
