import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, User } from '@/services/authService';
import { electronStorage } from '@/services/electronStorage';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = electronStorage.getToken('accessToken');
      if (token) {
        try {
          const userData = await authService.getMe();
          setUser(userData);
        } catch (error) {
          electronStorage.clearTokens();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await authService.login({ username, password });
      
      // Validate response
      if (!response) {
        throw new Error('No response received from server');
      }
      
      if (!response.accessToken) {
        throw new Error('No access token received from server');
      }
      
      if (!response.refreshToken) {
        throw new Error('No refresh token received from server');
      }
      
      // Store tokens
      electronStorage.setToken('accessToken', response.accessToken);
      electronStorage.setToken('refreshToken', response.refreshToken);
      
      // Verify tokens were stored
      const storedAccess = electronStorage.getToken('accessToken');
      const storedRefresh = electronStorage.getToken('refreshToken');
      
      if (!storedAccess || !storedRefresh) {
        throw new Error('Failed to store authentication tokens');
      }
      
      // Set user state
      setUser(response.user);
    } catch (error: any) {
      // Re-throw the error so LoginPage can handle it
      // The error message should already be properly formatted by authService
      throw error;
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
