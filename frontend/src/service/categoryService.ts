import { api } from "./apiService";

const API_BASE = "http://localhost:3000";

export interface Category {
  id: number;
  name: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await api.get<Category[]>(`${API_BASE}/categories`);
  return response.data;
}
