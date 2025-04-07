import { propexAPI } from "../_libs/axios";

export const createExample = async (data: { username: string }) =>
  await propexAPI.post("/users", data).then((res) => res.data);

export const getExample = async () => await propexAPI.get("/users").then((res) => res.data);

export const editExample = async (id: string, data: { username: string }) =>
  await propexAPI.put(`/users/${id}`, data).then((res) => res.data);

export const deleteExample = async (id: string) =>
  await propexAPI.delete(`/users/${id}`).then((res) => res.data);
