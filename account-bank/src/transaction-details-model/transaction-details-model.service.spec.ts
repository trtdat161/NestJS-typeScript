import { Test, TestingModule } from '@nestjs/testing';
import { TransactionDetailsModelService } from './transaction-details-model.service';

describe('TransactionDetailsModelService', () => {
  let service: TransactionDetailsModelService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TransactionDetailsModelService],
    }).compile();

    service = module.get<TransactionDetailsModelService>(TransactionDetailsModelService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
