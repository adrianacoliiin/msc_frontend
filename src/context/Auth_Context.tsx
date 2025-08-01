//src/context/Auth_Context.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

type User = {
  id: string;
  email: string;
  role: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const loadSession = async () => {
      try {
        let storedToken: string | null = null;
        let storedUser: string | null = null;

        if (Platform.OS === 'web') {
          storedToken = localStorage.getItem('userToken');
          storedUser = localStorage.getItem('userInfo');
        } else {
          storedToken = await SecureStore.getItemAsync('userToken');
          storedUser = await SecureStore.getItemAsync('userInfo');
        }

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.log('Error loading session', err);
      }
    };

    loadSession();
  }, []);

  const login = async (user: User, token: string) => {
    setUser(user);
    setToken(token);

    if (Platform.OS === 'web') {
      localStorage.setItem('userToken', token);
      localStorage.setItem('userInfo', JSON.stringify(user));
    } else {
      await SecureStore.setItemAsync('userToken', token);
      await SecureStore.setItemAsync('userInfo', JSON.stringify(user));
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);

    if (Platform.OS === 'web') {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userInfo');
    } else {
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userInfo');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
