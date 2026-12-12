import { api } from "./apiService";


export interface Category {
  id: number;
  name: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await api.get<Category[]>(`/categories`);
  return response.data;
}
