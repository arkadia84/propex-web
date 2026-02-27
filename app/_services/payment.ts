import { propexPublicAPI } from "../_libs/axios";
import { IResponseData } from "../_types/global";

export const getSignedUrl = async (url: string): Promise<{ signedUrl: string }> => {
  const response = await propexPublicAPI.get<IResponseData<{ signedUrl: string }>>(`/property/payment/moonpay/signed-url?url=${url}`).then((res) => res.data);
  return response.data;
}
