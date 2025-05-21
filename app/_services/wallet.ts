import { propexAPI } from "../_libs/axios";
import { IResponseData, IResponseList } from "../_types/global";
import { ITransaction, IWallet, ITransferFunds } from "../_types/wallet";

export const getWallet = async () =>
  await propexAPI.get<IResponseData<IWallet[]>>("/wallet").then((res) => res.data);

export const getTransaction = async () =>
  await propexAPI.get<IResponseList<ITransaction>>("/wallet/transactions").then((res) => res.data);

export const postTransferFunds = async (data: ITransferFunds) =>
  await propexAPI.post<IResponseData<ITransferFunds>>("/wallet/transfer", data).then((res) => res.data);
