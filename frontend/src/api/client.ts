import axios from "axios";

// backend port 8000 by default
// but can be overridden by VITE_API_URL in .env
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

export const apiClient = axios.create({baseURL: API_URL, timeout: 10000})