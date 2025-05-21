export interface IWallet {
  id: number;
  network: string;
  address: string;
  symbol: string;
  decimals: number;
  balance: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export enum TransactionType {
  SEND = 1,
  RECEIVE = 2,
}

export interface ITransaction {
  id: number;
  transactionHash: string;
  type: TransactionType;
  from: string;
  to: string;
  amount: number;
  walletId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITransferFunds {
  walletId: number;
  to: string;
  amount: number;
}
