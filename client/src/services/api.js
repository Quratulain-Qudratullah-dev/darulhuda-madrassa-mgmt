import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ht_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('ht_refresh_token');
      if (refreshToken) {
        try {
          const r = await axios.post('/api/v1/auth/refresh-token', { refreshToken });
          localStorage.setItem('ht_access_token', r.data.token);
          original.headers.Authorization = `Bearer ${r.data.token}`;
          return api(original);
        } catch {
          localStorage.removeItem('ht_access_token');
          localStorage.removeItem('ht_refresh_token');
        }
      }
    }
    return Promise.reject(err);
  }
);

export default api;
