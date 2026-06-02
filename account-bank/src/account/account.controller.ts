import {
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AccountService } from './account.service';
import { AccountInsertDTO } from './dtos/account._insert.dto';
import { AccountLoginDTO } from './dtos/account._login.dto';
import { AccountTransfer } from './dtos/account._chuyenTien.dto';
import { AccountUpdateDTO } from './dtos/account._update.dto';
import { AccountUpdateBalanceDTO } from './dtos/account._updateBalance.dto';

@Controller('api/account')
export class AccountController {
  constructor(private accountService: AccountService) {}

  // đăng ký
  @Post('register')
  async Register(@Body() accountInsertDTO: AccountInsertDTO) {
    const result = await this.accountService.register(accountInsertDTO);
    return {
      msg: 'register successful',
      result,
    };
  }

  // đăng nhập
  @Post('login')
  async Login(@Body() accountLogin: AccountLoginDTO) {
    const result = await this.accountService.LoginAccount(accountLogin);
    return {
      msg: 'login successful',
      result,
    };
  }

  // find all
  @Get('find-all')
  async findAll() {
    return await this.accountService.findAll();
  }

  // cập nhật tài khoản số dư 5000
  @Patch('balance')
  async updateBalance(
    @Body() accountUpdateBalanceDTO: AccountUpdateBalanceDTO,
  ) {
    const result = await this.accountService.updateMoneyAccount(
      accountUpdateBalanceDTO,
    );
    return {
      msg: 'cập nhật số dư thành công',
      result,
    };
  }

  // chuyển tiền  @Post('transfer')
  @Post('transfer')
  async transfer(@Body() accountTransfer: AccountTransfer) {
    const result = await this.accountService.chuyenTien(accountTransfer);
    return {
      msg: 'chuyển tiền thành công',
      result,
    };
  }

  // lịch sử giao dịch
  @Get('history/:accountId/:n')
  async historyTransfer(
    @Param('accountId') accountId: string,
    @Param('n') n: string, // nhận string trước
  ) {
    const result = await this.accountService.transactionHistory(
      accountId,
      parseInt(n),
    ); // parseInt để chuyển n thành number
    return {
      msg: 'lấy lịch sử giao dịch thành công',
      result,
    };
  }

  // lịch sử giao dịch trong khoảng thời gian
  @Get('transaction-inTime-range/:accountId/:startDate/:endDate') // transType? có dấu ? để optional
  async transactionInTimeRange(
    @Param('accountId') accountId: string,
    @Param('startDate') startDate: string,
    @Param('endDate') endDate: string,
    @Query('transType') transType?: string,
  ) {
    const result = await this.accountService.findTransactionInTimeRange(
      accountId,
      startDate,
      endDate,
      transType ? parseInt(transType) : undefined,
    );
    return {
      msg: 'thông kê giao dịch trong khoảng thời gian thành công',
      result,
    };
  }

  // cập nhật thông tin tài khoản
  @Patch('update')
  async updateAccount(@Body() accountUpdateDTO: AccountUpdateDTO) {
    const result = await this.accountService.updateAccount(accountUpdateDTO);
    return {
      msg: 'cập nhật thông tin tài khoản thành công',
      result,
    };
  }
}
