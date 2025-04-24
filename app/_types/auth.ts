export interface IRequestAuth {
  provider: string; // google, telegram
  credential: string
}

export interface IRequestRole {
  accessToken: string;
  role: 1 | 2 // 1 = investor, 2 = owner
}

export interface DataUserInfo {
  id:             number;
  username:       string;
  name:           string;
  email:          string;
  profilePicture: string;
  authProvider:   string;
  role:           null | 1 | 2;
  evmAddress:     string;
  verified:       boolean;
  premium:        boolean;
  createdAt:      Date;
  updatedAt:      Date;
  wallets:        Wallet[];
}

export interface Wallet {
  id:        number;
  network:   string;
  address:   string;
  symbol:    string;
  decimals:  number;
  balance:   string;
  userId:    number;
  createdAt: Date;
  updatedAt: Date;
}
