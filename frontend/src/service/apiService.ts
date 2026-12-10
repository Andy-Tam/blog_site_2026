import axios from "axios";

const TOKEN_KEY = "access_token";
const baseURL = "localhost:3000";

const api = axios.create({ baseURL: baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  config.headers.Authorization = `Bearer ${token}`;

  return config;
});

export { api };
