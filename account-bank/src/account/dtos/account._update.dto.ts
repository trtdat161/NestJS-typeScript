export class AccountUpdateDTO {
  id: string;
  username: string;
  password: string;
  phone: string;

  // -> balance mặc định = 0 như đê nên không cần gửi lên
}
