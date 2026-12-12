import { api } from "./apiService";

const API_BASE = "http://localhost:3000";

export interface Tag {
  id: number;
  name: string;
}

export async function fetchTags(
  tagSearch?: string,
  limit?: number,
): Promise<Tag[]> {
  const response = await api.get<Tag[]>(
    `${API_BASE}/tags?${limit?`limit=${limit}`:10}${tagSearch ? "&name=" + tagSearch : ""}`,
  );
  return response.data;
}

export async function createTag(name: string): Promise<Tag> {
  const response = await api.post<Tag>(`${API_BASE}/tags`, { name });
  return response.data;
}
