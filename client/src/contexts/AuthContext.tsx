import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { User, UserRole, ApiResponse } from '../types';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  quickDemoLogin: (targetRole: 'ADMIN' | 'DRIVER' | 'CUSTOMER' | 'PENDING_DRIVER') => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('tf_access_token');
      if (!token) {
        setIsLoading(false);
        return;
      }
      const res = await api.get<ApiResponse<User>>('/auth/me');
      if (res.data.success) {
        setUser(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load user profile:', err);
      localStorage.removeItem('tf_access_token');
      localStorage.removeItem('tf_refresh_token');
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>(
        '/auth/login',
        { email, password }
      );
      const { user: userData, accessToken, refreshToken } = res.data.data;
      localStorage.setItem('tf_access_token', accessToken);
      localStorage.setItem('tf_refresh_token', refreshToken);
      setUser(userData);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: any) => {
    setIsLoading(true);
    try {
      const res = await api.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>(
        '/auth/register',
        userData
      );
      const { user: newUser, accessToken, refreshToken } = res.data.data;
      localStorage.setItem('tf_access_token', accessToken);
      localStorage.setItem('tf_refresh_token', refreshToken);
      setUser(newUser);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('tf_access_token');
    localStorage.removeItem('tf_refresh_token');
    setUser(null);
    window.location.href = '/login';
  };

  const quickDemoLogin = async (targetRole: 'ADMIN' | 'DRIVER' | 'CUSTOMER' | 'PENDING_DRIVER') => {
    const creds: Record<string, { email: string; pass: string }> = {
      ADMIN: { email: 'admin@truckflow.com', pass: 'Admin@123' },
      DRIVER: { email: 'rajesh.kumar@truckflow.com', pass: 'Driver@123' },
      CUSTOMER: { email: 'john.customer@example.com', pass: 'Customer@123' },
      PENDING_DRIVER: { email: 'vikram.sharma@truckflow.com', pass: 'Driver@123' },
    };
    const { email, pass } = creds[targetRole];
    await login(email, pass);
  };

  const refreshUserProfile = async () => {
    await fetchProfile();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : null,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        quickDemoLogin,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
