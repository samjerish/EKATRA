import axios from 'axios';

const BASE = import.meta.env.VITE_ADMIN_API_URL || '/api';

let adminToken: string | null = null;

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export const adminApi = axios.create({
  baseURL: BASE,
  withCredentials: true,
});

adminApi.interceptors.request.use((config) => {
  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }
  return config;
});
