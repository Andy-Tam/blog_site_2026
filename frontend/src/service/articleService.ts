import { api } from "./apiService";
import type { Tag } from "./tagService";

const API_BASE = "http://localhost:3000";

export interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  publishStatus?: string;
  isPublic?: boolean;
  categoryId?: number | null;
  category?: { id: number; name: string } | null;
  tags?: Tag[];
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  createdBy?: string;
  createdByUser?: { id: number; displayName: string };
}
interface PaginatedResponse {
  data: Article[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export interface ArticleFormData {
  title: string;
  slug: string;
  content: string;
  publishStatus?: string;
  isPublic?: boolean;
  categoryId?: number | null;
  tagIds?: number[];
}
export async function fetchArticles({
  currentPage,
  limit,
}: {
  currentPage: number;
  limit: number;
}): Promise<PaginatedResponse> {
  const response = await api.get<PaginatedResponse>(
    `${API_BASE}/articles?page=${currentPage}&limit=${limit}`,
  );
  return response.data;
}

export async function fetchMyArticles(): Promise<PaginatedResponse> {
  const response = await api.get<PaginatedResponse>(`${API_BASE}/articles/my`);
  return response.data;
}

export async function fetchArticleBySlug(slug: string): Promise<Article> {
  const response = await api.get<Article>(`${API_BASE}/articles/${slug}`);
  return response.data;
}

export async function createArticle(data: ArticleFormData): Promise<Article> {
  const response = await api.post<Article>(`${API_BASE}/articles`, data);
  return response.data;
}

export async function updateArticle(
  id: number,
  data: ArticleFormData,
): Promise<Article> {
  const response = await api.patch<Article>(`${API_BASE}/articles/${id}`, data);
  return response.data;
}

export async function deleteArticle(id: number): Promise<void> {
  await api.delete(`${API_BASE}/articles/${id}`);
}
