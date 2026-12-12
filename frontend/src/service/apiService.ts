import axios from "axios";
import { env } from "../config/env";

const baseURL = env.VITE_API_URL;

const api = axios.create({ baseURL, withCredentials: true });


export { api };
