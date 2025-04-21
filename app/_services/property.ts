import { propexPublicAPI } from "../_libs/axios";
import { IResponseList } from "../_types/global";
import { DataProperty } from "../_types/property";

export const getProperty = async () => await propexPublicAPI.get<IResponseList<DataProperty>>("/property").then((res) => res.data);

