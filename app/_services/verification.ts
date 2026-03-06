import { propexAPI } from "../_libs/axios";
import { IResponseData } from "../_types/global";

export interface VerificationSession {
  sessionId: string;
  url: string;
  tokenId: string;
}

export const requestVerification = async (data: { userId: number, email: string, phoneNumber: string }): Promise<IResponseData<VerificationSession>> =>
  await propexAPI.post<IResponseData<VerificationSession>>("/user/verification/session/request", data).then((res) => res.data);
