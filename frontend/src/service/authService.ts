import { api } from "./apiService";


export async function loginUser(credentials: { username: string; password: string }) {
  const response = await api.post(`/auth/login`, credentials);
  return response.data;
}

export async function registerUser(credentials: { username: string; password: string; displayName?: string }) {
  const response = await api.post(`/auth/register`, credentials);
  return response.data;
}
