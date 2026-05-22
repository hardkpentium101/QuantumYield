import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

let authToken = null;

// Helper to update the token in memory
export const setAuthToken = (token) => {
  authToken = token;
};

// Request interceptor to add JWT authorization header dynamically
api.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
