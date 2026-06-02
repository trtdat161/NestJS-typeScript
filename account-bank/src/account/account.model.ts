import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'Account',
  versionKey: false,
})
export class Account extends Document {
  @Prop({
    type: String,
    unique: true,
  })
  username: string;

  @Prop({
    type: String,
  })
  password: string;

  @Prop({
    type: String,
    unique: true,
  })
  phone: string;

  @Prop({
    type: Number,
    default: 0, // mặc định tài khoản = 0 như đề
  })
  balance: number;
}

export const AccountSchema = SchemaFactory.createForClass(Account);
