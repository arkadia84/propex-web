import { propexAPI } from "../_libs/axios";
import { IResponseData, IResponseList } from "../_types/global";
import { ITransaction, IWallet, ITransferFunds, IResponseGetListNFT, ISafeTransaction, ITransferFundsV2 } from "../_types/wallet";

export const getWallet = async () =>
  await propexAPI.get<IResponseData<IWallet[]>>("/wallet").then((res) => res.data);

export const getWalletRefresh = async () =>
  await propexAPI.get<IResponseData<IWallet[]>>("/wallet/refresh").then((res) => res.data);

export const getTransaction = async () =>
  await propexAPI.get<IResponseList<ITransaction>>("/wallet/transactions").then((res) => res.data);

export const getListNFT = async () =>
  await propexAPI.get<IResponseList<IResponseGetListNFT>>("/wallet/nft").then((res) => res.data);

export const postTransferFunds = async (data: ITransferFunds) =>
  await propexAPI.post<IResponseData<ITransferFunds>>("/wallet/transfer", data).then((res) => res.data);

export const getHistoryTransaction = async (id: string, params?: { limit?: number; page?: number }) =>
  await propexAPI.get<IResponseList<IResponseData<ISafeTransaction[]>>>(`/property/wallet/${id}/transactions`, { params }).then((res) => res.data);

export const postApproveTransaction = async (data: { id: string }) =>
  await propexAPI.post<IResponseData<ISafeTransaction>>(`/property/wallet/confirm`, data).then((res) => res.data);

export const postRejectTransaction = async (data: { id: string }) =>
  await propexAPI.post<IResponseData<ISafeTransaction>>(`/property/wallet/reject`, data).then((res) => res.data);

export const postRequestWithdrawalOtp = async (data: { walletId: string, amount: number }) =>
  await propexAPI.post<IResponseData<{ email: string, verificationToken: string}>>(`/wallet/request-otp`, data).then((res) => res.data);

export const postTransferFundsWithOtp = async (data: ITransferFundsV2) =>
  await propexAPI.post<IResponseData<string>>(`/wallet/transfer-new`, data).then((res) => res.data);
