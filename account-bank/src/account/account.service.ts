import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Account } from './account.model';
import { Model, Types } from 'mongoose';
import { AccountInsertDTO } from './dtos/account._insert.dto';
import * as bcrypt from 'bcrypt';
import { AccountLoginDTO } from './dtos/account._login.dto';
import { AccountTransfer } from './dtos/account._chuyenTien.dto';
import { TransactionDetails } from 'src/transaction-details-model/transaction.model';
import { plainToInstance } from 'class-transformer';
import { AccountResponseDTO } from './dtos/accountResponse.dto';
import { AccountUpdateDTO } from './dtos/account._update.dto';
import { TransferResponseDTO } from 'src/transaction-details-model/dtos/transferResponse.dto';
import { AccountUpdateBalanceDTO } from './dtos/account._updateBalance.dto';

@Injectable()
export class AccountService {
  // DI mỗi model phải gắn với một property riêng
  constructor(
    @InjectModel(Account.name)
    private accountModel: Model<Account>,

    @InjectModel(TransactionDetails.name)
    private transactionDetailsModel: Model<TransactionDetails>,
  ) {}

  // findAll
  async findAll() {
    let accounts = await this.accountModel.find().exec();
    return accounts.map((account) =>
      plainToInstance(AccountResponseDTO, account.toObject(), {
        excludeExtraneousValues: true,
      }),
    );
  }

  // ------------- đăng ký tài khoản (CÂU 1) -------------
  async register(accountInsertDTO: AccountInsertDTO) {
    // check username unique
    const existing = await this.accountModel.findOne({
      username: accountInsertDTO.username,
    });
    if (existing) {
      throw new BadRequestException('Username already exists');
    }

    if (!accountInsertDTO.username?.trim()) {
      throw new BadRequestException('Username is required');
    }

    if (!accountInsertDTO.password?.trim()) {
      throw new BadRequestException('Password is required');
    }

    if (!accountInsertDTO.phone?.trim()) {
      throw new BadRequestException('Phone is required');
    }

    if (!/^\d{10}$/.test(accountInsertDTO.phone)) {
      throw new BadRequestException('Phone must be exactly 10 digits');
    }

    // hashPassword
    const hashPass = await bcrypt.hash(accountInsertDTO.password, 10); // 10 là độ tốn tài nguyên, vòng lặp để tạo hash
    accountInsertDTO.password = hashPass;

    return await new this.accountModel(accountInsertDTO).save();
  }

  // ------------- đăng nhập tài khoản (CÂU 1) -------------
  async LoginAccount(accountLoginDTO: AccountLoginDTO) {
    const account = await this.accountModel.findOne({
      username: accountLoginDTO.username,
    });

    if (!account) {
      throw new BadRequestException('Invalid username or password');
    }

    const isValid = await bcrypt.compare(
      accountLoginDTO.password,
      account.password,
    );

    if (!isValid) {
      throw new BadRequestException('Invalid username or password');
    }
    return plainToInstance(AccountResponseDTO, account.toObject(), {
      excludeExtraneousValues: true,
    });
  }

  // cập nhật tài khoản bất kỳ số dư thành 5000 để test chuyển (CÂU 3-A)
  async updateMoneyAccount(accountUpdateBalanceDTO: AccountUpdateBalanceDTO) {
    const { id, balance } = accountUpdateBalanceDTO;

    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid account id');
    }

    if (isNaN(balance) || typeof balance !== 'number') {
      throw new BadRequestException('balance must be a number!');
    }

    if (balance < 0) {
      throw new BadRequestException(
        'Balance must be greater than or equal to 0',
      );
    }

    const account = await this.accountModel
      .findByIdAndUpdate(
        id,
        { balance: balance }, // dùng {}
        { new: true }, // { new: true } đảm bảo account là dữ liệu sau khi update
      )
      .exec();

    if (!account) {
      throw new NotFoundException('Account not found');
    }
    return plainToInstance(AccountResponseDTO, account.toObject(), {
      excludeExtraneousValues: true,
    });
  }

  // hàm validate và kiểm tra số dư (CÂU 3-B)
  async chuyenTien(accountTransfer: AccountTransfer) {
    // Validate tiền TRƯỚC — tránh query DB thừa
    if (accountTransfer.money <= 0) {
      throw new BadRequestException('Money must be greater than 0');
    }

    // Check trùng ID TRƯỚC
    if (
      accountTransfer.fromAccountId.toString() ===
      accountTransfer.accountReceiverId.toString()
    ) {
      throw new BadRequestException('Sender and receiver cannot be the same');
    }

    const sender = await this.accountModel
      .findById(accountTransfer.fromAccountId)
      .exec();
    if (!sender) {
      throw new NotFoundException('Sender account not found');
    }

    const receiver = await this.accountModel
      .findById(accountTransfer.accountReceiverId)
      .exec();
    if (!receiver) {
      throw new NotFoundException('Receiver account not found');
    }

    if (sender.balance < accountTransfer.money) {
      throw new BadRequestException('Insufficient balance');
    }

    const TransMoney = accountTransfer.money;

    sender.balance -= TransMoney;
    await sender.save();

    receiver.balance += TransMoney;
    await receiver.save();

    await new this.transactionDetailsModel({
      AccID: sender._id,
      TransMoney: TransMoney,
      TransType: 2,
      DateOfTrans: new Date(),
    }).save();

    await new this.transactionDetailsModel({
      AccID: receiver._id,
      TransMoney: TransMoney,
      TransType: 1,
      DateOfTrans: new Date(),
    }).save();

    return {
      message: 'Chuyen tien thanh cong',
      sender: plainToInstance(AccountResponseDTO, sender.toObject(), {
        excludeExtraneousValues: true,
      }),
      receiver: plainToInstance(AccountResponseDTO, receiver.toObject(), {
        excludeExtraneousValues: true,
      }),
    };
  }

  // (CÂU 2)
  async transactionHistory(accountId: string, n: number) {
    if (!Types.ObjectId.isValid(accountId)) {
      throw new BadRequestException('Invalid account id');
    }
    const transactions = await this.transactionDetailsModel
      .find({
        AccID: new Types.ObjectId(accountId),
      })
      .sort({ DateOfTrans: -1 })
      .limit(n)
      .exec();
    // chuyển đổi dữ liệu trả về thành DTO
    return transactions.map((t) =>
      plainToInstance(
        TransferResponseDTO,
        {
          accID: t.AccID,
          transMoney: t.TransMoney,
          transType: t.TransType === 1 ? 'tiền gửi' : 'tiền rút',
          dateOfTrans: t.DateOfTrans,
        },
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }

  // (CÂU 4)
  async findTransactionInTimeRange(
    accountId: string,
    startDate: string,
    endDate: string,
    transType?: number,
  ) {
    if (!Types.ObjectId.isValid(accountId)) {
      throw new BadRequestException('Invalid account id');
    }

    if (!startDate || !endDate) {
      throw new BadRequestException('Start date and end date are required');
    }

    // Thêm query object để filter transType optional
    const query: any = {
      AccID: new Types.ObjectId(accountId),
      DateOfTrans: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    };

    if (transType) {
      query.TransType = transType;
    }

    const transactions = await this.transactionDetailsModel.find(query);

    return transactions.map((t) =>
      plainToInstance(
        TransferResponseDTO,
        {
          accID: t.AccID,
          transMoney: t.TransMoney,
          transType: t.TransType === 1 ? 'tiền gửi' : 'tiền rút',
          dateOfTrans: t.DateOfTrans,
        },
        { excludeExtraneousValues: true },
      ),
    );
  }
  /*
"tiền gửi" = tiền được gửi VÀO tài khoản (deposit)
"tiền rút" = tiền bị lấy RA khỏi tài khoản (withdraw)
*/

  // (CÂU 5)
  async updateAccount(
    accountUpdateDTO: AccountUpdateDTO,
  ): Promise<AccountResponseDTO> {
    if (!accountUpdateDTO.id || !Types.ObjectId.isValid(accountUpdateDTO.id)) {
      throw new BadRequestException('Invalid account id');
    }

    // Chỉ update field nào được gửi lên
    const updateData: any = {};
    if (accountUpdateDTO.username?.trim()) {
      updateData.username = accountUpdateDTO.username;
    }
    if (accountUpdateDTO.phone?.trim()) {
      if (!/^\d{10}$/.test(accountUpdateDTO.phone)) {
        throw new BadRequestException('Phone must be exactly 10 digits');
      }
      updateData.phone = accountUpdateDTO.phone;
    }
    if (accountUpdateDTO.password?.trim()) {
      updateData.password = await bcrypt.hash(accountUpdateDTO.password, 10);
    }

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('No fields to update');
    }

    const account = await this.accountModel.findByIdAndUpdate(
      accountUpdateDTO.id,
      updateData,
      { new: true },
    );

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return plainToInstance(AccountResponseDTO, account.toObject(), {
      excludeExtraneousValues: true,
    });
  }
}
