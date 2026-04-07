import { createContext, useEffect, useState } from "react";

import { fetchCurrentUser, loginUser, registerUser, updateCurrentUser } from "../services/authService.js";

export const AuthContext = createContext(null);

const storageKey = "community_issue_reporter_token";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(storageKey) || "");
  const [isLoading, setIsLoading] = useState(Boolean(localStorage.getItem(storageKey)));

  useEffect(() => {
    const bootstrapUser = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
      } catch {
        localStorage.removeItem(storageKey);
        setToken("");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapUser();
  }, [token]);

  const storeSession = (authData) => {
    localStorage.setItem(storageKey, authData.token);
    setToken(authData.token);
    setUser(authData.user);
  };

  const login = async (payload) => {
    const data = await loginUser(payload);
    storeSession(data);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    storeSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(storageKey);
    setToken("");
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const data = await updateCurrentUser(payload);
    setUser(data.user);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        updateProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
