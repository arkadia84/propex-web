import { propexPublicAPI } from "../_libs/axios";

export async function subscribe(email: string) {
  return propexPublicAPI.post("/subscribe", { email }).then((res) => res.data);
}
