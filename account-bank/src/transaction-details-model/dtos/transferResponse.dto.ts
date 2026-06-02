import { Expose, Transform } from 'class-transformer';
import dayjs from 'dayjs';

export class TransferResponseDTO {
  @Expose()
  accID: string;

  @Expose()
  transMoney: number;

  @Expose()
  transType: string; // chuyển số thành gửi/nhận

  @Expose()
  @Transform(({ value }) =>
    value ? dayjs(value).format('DD/MM/YYYY HH:mm:ss') : null,
  )
  dateOfTrans: Date;
}
// phải có expose
