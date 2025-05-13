import { propexAPI } from "../_libs/axios";
import { IResponseData, IResponseList } from "../_types/global";
import { ITransaction, IWallet } from "../_types/wallet";

export const getWallet = async () =>
  await propexAPI.get<IResponseData<IWallet[]>>("/wallet").then((res) => res.data);

export const getTransaction = async () =>
  await propexAPI.get<IResponseList<ITransaction>>("/wallet/transactions").then((res) => res.data);
