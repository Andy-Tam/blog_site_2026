import { api } from "./apiService";

const API_BASE = "http://localhost:3000";

export async function loginUser(credentials: { username: string; password: string }) {
  const response = await api.post(`${API_BASE}/auth/login`, credentials);
  return response.data;
}

export async function registerUser(credentials: { username: string; password: string; displayName?: string }) {
  const response = await api.post(`${API_BASE}/auth/register`, credentials);
  return response.data;
}
