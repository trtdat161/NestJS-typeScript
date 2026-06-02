import { Expose, Transform } from 'class-transformer';

export class AccountResponseDTO {
  @Expose()
  @Transform(({ obj }) => obj._id.toString())
  id: string;

  @Expose()
  username: string;

  @Expose()
  phone: string;

  @Expose()
  balance: number;
}
