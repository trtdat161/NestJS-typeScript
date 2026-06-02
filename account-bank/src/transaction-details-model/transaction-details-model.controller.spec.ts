import { Test, TestingModule } from '@nestjs/testing';
import { TransactionDetailsModelController } from './transaction-details-model.controller';

describe('TransactionDetailsModelController', () => {
  let controller: TransactionDetailsModelController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionDetailsModelController],
    }).compile();

    controller = module.get<TransactionDetailsModelController>(TransactionDetailsModelController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
