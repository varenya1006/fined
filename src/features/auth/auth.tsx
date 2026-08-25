import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AuthContextType {
  userEmail: string | null;
  authToken: string | null;
  isLoading: boolean;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ASYNC_STORAGE_KEY = "@fined_user_email";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStorage() {
      try {
        const savedEmail = await AsyncStorage.getItem(ASYNC_STORAGE_KEY);
        if (savedEmail) {
          setUserEmail(savedEmail);
        } else {
          // Default user for local dev convenience
          setUserEmail("john.doe@example.com");
          await AsyncStorage.setItem(ASYNC_STORAGE_KEY, "john.doe@example.com");
        }
      } catch (err) {
        console.error("Failed to load auth email:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadStorage();
  }, []);

  const login = async (email: string) => {
    try {
      setUserEmail(email);
      await AsyncStorage.setItem(ASYNC_STORAGE_KEY, email);
    } catch (err) {
      console.error("Failed to save auth email:", err);
    }
  };

  const logout = async () => {
    try {
      setUserEmail(null);
      await AsyncStorage.removeItem(ASYNC_STORAGE_KEY);
    } catch (err) {
      console.error("Failed to remove auth email:", err);
    }
  };

  const authToken = userEmail ? `mock_token:${userEmail}` : null;

  return (
    <AuthContext.Provider value={{ userEmail, authToken, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
