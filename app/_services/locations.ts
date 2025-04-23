import { propexPublicAPI } from "../_libs/axios";
import { IResponseList } from "../_types/global";
import { DataCity, DataCountry, DataProvice, DataSubDistrict } from "../_types/locations";

export const getListCountries = async () => await propexPublicAPI.get<IResponseList<DataCountry>>("/location/countries").then((res) => res.data);
export const getListProvinces = async (id: number) => await propexPublicAPI.get<IResponseList<DataProvice>>(`/location/countries/${id}`).then((res) => res.data);
export const getListCities = async (id: number) => await propexPublicAPI.get<IResponseList<DataCity>>(`/location/provinces/${id}`).then((res) => res.data);
export const getListSubDistrict = async (id: number) => await propexPublicAPI.get<IResponseList<DataSubDistrict>>(`/location/cities/${id}`).then((res) => res.data);
