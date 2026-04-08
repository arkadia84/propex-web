import { AxiosResponse } from "axios";
import { propexPublicAPI, propexAPI } from "../_libs/axios";
import { Data, IResponseData, IResponseList } from "../_types/global";
import {
  DataProperty,
  DataPropertyOwner,
  IRequestSendNotification,
  PropertyParams,
  IResponseSendNotification,
  IRequestCreatePaymentInquiry,
  IResponseCreatePaymentInquiry,
  IRequestCreateFractionalizeInquiry,
  IResponseCreateFractionalizeInquiry,
  IRequestCreateInvestorPayment,
  IMultiSigWallet,
  IRequestMultisigTransferFunds,
  IRequestWaitlist,
  WaitlistMember,
  PropertyWaitlistParams
} from "../_types/property";
import { IResponseGetListNFTMultiSig } from "../_types/wallet";

export const getProperty = async (params: PropertyParams) => await propexPublicAPI.get<IResponseList<DataProperty>>("/property", { params }).then((res) => res.data);
export const getDetailProperty = async (id: string) => await propexPublicAPI.get<IResponseData<DataProperty>>("/property/" + id).then((res) => res.data);
export const getListPropertyOwner = async () => await propexAPI.get<AxiosResponse<IResponseData<DataPropertyOwner[]>>>("/property/self").then((res) => res.data);
export const getPropertyOwnerById = async (id: string) => await propexAPI.get<IResponseData<DataPropertyOwner>>(`/property/self/${id}`).then((res) => res.data);
export const duplicatePropertyOwnerListing = async (id: string) => await propexAPI.post<IResponseData<DataPropertyOwner>>(`/property/self/duplicate/${id}`).then((res) => res.data);

export const getMultiSigWallet = async (id: string) => await propexAPI.get<IResponseData<IMultiSigWallet[]>>(`/property/wallet/${id}`).then((res) => res.data);
export const postMultisigTransferFunds = async (data: IRequestMultisigTransferFunds) => await propexAPI.post<IResponseData<null>>("/property/wallet/send-token", data).then((res) => res.data);
export const getListNFTMultiSig = async (id: string) => await propexAPI.get<IResponseData<Data<IResponseGetListNFTMultiSig>>>(`/property/wallet/${id}/nft`).then((res) => res.data);

export const getRecommendationProperty = async (id: string) => await propexPublicAPI.get<IResponseData<DataProperty[]>>(`/property/${id}/recommendation`).then((res) => res.data);

export const createPropertyOwnerListing = async (data: FormData) =>
  await propexAPI.post("/property", data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }).then((res) => res.data);

export const createPaymentInquiry = async (data: IRequestCreatePaymentInquiry) =>
  await propexAPI.post<IResponseData<IResponseCreatePaymentInquiry>>("/property/payment/inquiry", data).then((res) => res.data);

export const createPayment = async (data: IRequestCreatePaymentInquiry) =>
  await propexAPI.post<IResponseData<IResponseCreatePaymentInquiry>>("/property/payment/purchase", data).then((res) => res.data);

export const createInvestorPayment = async (data: IRequestCreateInvestorPayment) =>
  await propexAPI.post<IResponseData<null>>("/property/purchase", data).then((res) => res.data);

export const createFractionalizeInquiry = async (data: IRequestCreateFractionalizeInquiry) =>
  await propexAPI.post<IResponseData<IResponseCreateFractionalizeInquiry>>("/property/fractionalize/inquiry", data).then((res) => res.data);

export const createFractionalizeExecute = async (data: IRequestCreateFractionalizeInquiry) =>
  await propexAPI.post<IResponseData<IResponseCreateFractionalizeInquiry>>("/property/fractionalize/execute", data).then((res) => res.data);

export const updatePropertyOwnerListing = async (data: FormData) =>
  await propexAPI.put(`/property`, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }).then((res) => res.data);

export const joinWaitlist = async (data: IRequestWaitlist) =>
  await propexAPI.post('/property/waitlist/join', data)
    .then((res) => res.data);

export const leaveWaitlist = async (data: IRequestWaitlist) =>
  await propexAPI.delete(`/property/waitlist/${data.id}`)
    .then((res) => res.data);

export const checkWaitlist = async (data: IRequestWaitlist) =>
  await propexAPI.post('/property/waitlist/check', data)
    .then((res) => res.data);

export const sendNotification = async (payload: IRequestSendNotification) => await propexPublicAPI.post<IResponseData<IResponseSendNotification>>("/test/notification/send", payload).then((res) => res.data);

export const getPropertyWaitlist = async (id: string, params: PropertyWaitlistParams) => await propexAPI.get<IResponseData<Data<WaitlistMember>>>(`/property/${id}/waitlist`, { params }).then((res) => res.data);

export const createPaymentV2 = async (data: IRequestCreatePaymentInquiry) =>
  await propexAPI.post<IResponseData<IResponseCreatePaymentInquiry>>("/property-v2/payment/purchase", data).then((res) => res.data);

export const createFractionalizeExecuteV2 = async (data: IRequestCreateFractionalizeInquiry) =>
  await propexAPI.post<IResponseData<IResponseCreateFractionalizeInquiry>>("/property-v2/fractionalize/execute", data).then((res) => res.data);

export const upadePropertyStatus = async (id: string, isComingSoon: boolean) =>
  await propexAPI.put<IResponseData<null>>(`/property/${id}`, { isComingSoon }).then((res) => res.data);
