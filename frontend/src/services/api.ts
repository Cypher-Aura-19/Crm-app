import axios, { AxiosError } from 'axios';

// Use relative URL to work with Vite proxy, or full URL if env var is set
const API_URL = import.meta.env.VITE_API_URL || '/api';

// Debug: Log API configuration
if (import.meta.env.DEV) {
  console.log('API Configuration:', {
    API_URL,
    isRelative: !API_URL.startsWith('http'),
    env: import.meta.env.MODE,
  });
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

import { electronStorage } from './electronStorage';

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = electronStorage.getToken('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // Handle network errors (no response received)
    if (!error.response) {
      let networkErrorMessage = 'Network error occurred';
      
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        networkErrorMessage = 'Request timed out. Please check your connection and try again.';
      } else if (error.message === 'Network Error') {
        networkErrorMessage = 'Unable to connect to server. Please check your connection and try again.';
      } else if (error.request) {
        networkErrorMessage = 'No response from server. Please check your connection and try again.';
      }
      
      // Create a new error with a clear message
      const networkError = new Error(networkErrorMessage);
      (networkError as any).isNetworkError = true;
      (networkError as any).originalError = error;
      return Promise.reject(networkError);
    }

    // Handle 401 errors (unauthorized) - attempt token refresh
    // BUT: Don't intercept 401s for auth endpoints (login, logout, refresh) as these are expected 401 responses
    const requestUrl = originalRequest?.url || error.config?.url || '';
    const isAuthEndpoint = requestUrl.includes('/auth/login') || 
                          requestUrl.includes('/auth/logout') ||
                          requestUrl.includes('/auth/refresh');
    
    // For auth endpoints, pass through the error with original response data
    if (isAuthEndpoint && error.response?.status === 401) {
      // Extract error message from response for auth endpoints
      if (error.response?.data) {
        const responseData = error.response.data as any;
        if (responseData.message) {
          const extractedError = new Error(responseData.message);
          (extractedError as any).statusCode = error.response.status;
          (extractedError as any).response = error.response;
          (extractedError as any).responseData = responseData;
          return Promise.reject(extractedError);
        }
      }
      // If no message, return original error
      return Promise.reject(error);
    }
    
    // For non-auth endpoints, attempt token refresh on 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = electronStorage.getToken('refreshToken');
        if (!refreshToken) {
          // No refresh token, redirect to login
          electronStorage.clearTokens();
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          throw new Error('Session expired. Please login again.');
        }

        // Create a temporary axios instance for refresh to avoid infinite loop
        const refreshAxios = axios.create({
          baseURL: API_URL.startsWith('http') ? API_URL : `${window.location.origin}${API_URL}`,
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        });

        const response = await refreshAxios.post('/auth/refresh', {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;
        electronStorage.setToken('accessToken', accessToken);
        electronStorage.setToken('refreshToken', newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError: any) {
        electronStorage.clearTokens();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        
        // Return a clear error message
        const authError = new Error(refreshError.message || 'Session expired. Please login again.');
        (authError as any).isAuthError = true;
        return Promise.reject(authError);
      }
    }

    // For other errors, extract message from response if available
    if (error.response?.data) {
      const responseData = error.response.data as any;
      if (responseData.message) {
        const extractedError = new Error(responseData.message);
        (extractedError as any).statusCode = error.response.status;
        (extractedError as any).responseData = responseData;
        return Promise.reject(extractedError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
