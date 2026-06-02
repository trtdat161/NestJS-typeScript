import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  TransactionDetails,
  TransactionDetailsSchema,
} from './transaction.model';
import { TransactionDetailsModelService } from './transaction-details-model.service';
import { TransactionDetailsModelController } from './transaction-details-model.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TransactionDetails.name,
        schema: TransactionDetailsSchema,
      },
    ]),
  ],
  providers: [TransactionDetailsModelService],
  controllers: [TransactionDetailsModelController],
})
export class TransactionDetailsModelModule {}
