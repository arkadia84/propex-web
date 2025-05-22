import { PortfolioItem, IResponsePortfolioStats } from "@/app/_types/portfolio";
import { propexAPI } from "../_libs/axios";
import { IResponseData } from "../_types/global";
import { AxiosResponse } from "axios";

export const getListPortfolio = async () =>
  await propexAPI.get<AxiosResponse<IResponseData<PortfolioItem[]>>>("/portofolio").then((res) => res.data);

export const getPortfolioStats = async () =>
  await propexAPI.get<IResponseData<IResponsePortfolioStats>>("/portofolio/stats").then((res) => res.data);