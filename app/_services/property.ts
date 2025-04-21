import { propexPublicAPI } from "../_libs/axios";
import { IResponseList } from "../_types/global";
import { DataProperty, PropertyParams } from "../_types/property";

export const getProperty = async (params: PropertyParams) => await propexPublicAPI.get<IResponseList<DataProperty>>("/property", { params }).then((res) => res.data);

