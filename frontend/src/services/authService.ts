import api from './api';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

import { electronStorage } from './electronStorage';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
      const response = await api.post('/auth/login', credentials);
      
      if (!response.data) {
        throw new Error('No data in response from server');
      }
      
      // Handle both { success: true, data: {...} } and direct { accessToken, refreshToken, user }
      const responseData = response.data.data || response.data;
      
      if (!responseData.accessToken) {
        throw new Error('Server response missing access token');
      }
      
      if (!responseData.refreshToken) {
        throw new Error('Server response missing refresh token');
      }
      
      if (!responseData.user) {
        throw new Error('Server response missing user data');
      }
      
      const result: AuthResponse = {
        accessToken: responseData.accessToken,
        refreshToken: responseData.refreshToken,
        user: responseData.user,
      };
      
      return result;
    } catch (error: any) {
      // Extract error message from various possible formats
      let errorMessage = 'Login failed. Please try again.';
      
      // Check if interceptor already extracted the message (from responseData)
      if (error.responseData?.message) {
        errorMessage = error.responseData.message;
      } else if (error.response?.data) {
        // Backend error response format: { success: false, message: '...' }
        const responseData = error.response.data;
        if (responseData?.message) {
          errorMessage = responseData.message;
        } else if (typeof responseData === 'string') {
          errorMessage = responseData;
        } else if (responseData?.error) {
          errorMessage = responseData.error;
        }
        
        // Handle validation errors
        if (responseData?.errors && Array.isArray(responseData.errors)) {
          errorMessage = responseData.errors.map((e: any) => e.message || e).join(', ');
        }
      } else if (error.request) {
        // Network error - no response received
        errorMessage = 'Unable to connect to server. Please check your connection and try again.';
      } else if (error.message) {
        // Use the error message directly (may have been extracted by interceptor)
        errorMessage = error.message;
      }
      
      // Create a new error with the extracted message
      const extractedError = new Error(errorMessage);
      (extractedError as any).originalError = error;
      (extractedError as any).statusCode = error.statusCode || error.response?.status;
      
      throw extractedError;
    }
  },

  refreshToken: async (refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = electronStorage.getToken('refreshToken');
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken });
    }
    electronStorage.clearTokens();
  },

  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data.data;
  },
};
