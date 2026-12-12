import axios from "axios";
import { env } from "../config/env";

const TOKEN_KEY = env.VITE_LOCAL_STORAGE_ACCESS_TOKEN_KEY;
const baseURL = env.VITE_API_URL;

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  // Only attach the header when logged in, so public endpoints (including
  // optional-auth article reads) are not sent a literal "Bearer null".
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export { api };
