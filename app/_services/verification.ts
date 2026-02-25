import { propexAPI } from "../_libs/axios";
import { IResponseData } from "../_types/global";

export const requestVerification = async (data: { userId: number, email: string, phoneNumber: string }): Promise<IResponseData<{ sessionId: string, url: string}>> =>
  await propexAPI.post<IResponseData<{ sessionId: string, url: string}>>("/user/verification/session", data).then((res) => res.data);
