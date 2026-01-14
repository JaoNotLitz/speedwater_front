import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { dataService } from '../services/api';

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  refreshUserStats: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('speedwater_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      // Attempt to refresh stats immediately on load
      refreshUserStatsInternal(parsedUser.user_name);
    } else {
      setIsLoading(false);
    }
  }, []);

  const refreshUserStatsInternal = async (userName: string) => {
    try {
      const scoreboard = await dataService.getScoreboard();
      const updatedUser = scoreboard.find(u => u.user_name === userName);
      if (updatedUser) {
        setUser(updatedUser);
        localStorage.setItem('speedwater_user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error("Failed to refresh user stats", error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUserStats = async () => {
    if (user) {
      await refreshUserStatsInternal(user.user_name);
    }
  };

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('speedwater_user', JSON.stringify(userData));
    refreshUserStatsInternal(userData.user_name);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('speedwater_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUserStats, isLoading }}>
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