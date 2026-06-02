import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';

@Schema({
  collection: 'TransactionDetails',
  versionKey: false,
})
export class TransactionDetails extends Document {
  // foreign key
  @Prop({
    type: Types.ObjectId,
    ref: 'Account',
  })
  AccID: Types.ObjectId;

  @Prop({
    type: Number,
  })
  TransMoney: number;

  @Prop({
    type: Number,
  })
  TransType: number;

  @Prop({
    type: Date,
  })
  DateOfTrans: Date;
}

export const TransactionDetailsSchema =
  SchemaFactory.createForClass(TransactionDetails);
