import { createContext, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService";
import { getToken, removeToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    async function loadUser() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        if (error.status === 401 || error.status === 404) {
          removeToken();
        }
      }
      setLoading(false);
    }

    loadUser();
  }, []);

  async function login(email, password) {
    const loggedInUser = await authService.login(email, password);
    setUser(loggedInUser);
  }

  async function signup(name, email, password) {
    await authService.signup(name, email, password);
    await login(email, password);
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  // Used when the server says the token is not valid anymore
  function clearSession() {
    removeToken();
    setUser(null);
  }

  const value = { user, loading, login, signup, logout, clearSession };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
