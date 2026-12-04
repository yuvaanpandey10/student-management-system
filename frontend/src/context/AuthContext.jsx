import {
  useCallback,
  useEffect,
  useState,
} from "react";
import toast from "react-hot-toast";
import { getAdminProfile } from "../services/authService";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    sessionStorage.getItem("adminToken"),
  );
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(
    () => Boolean(sessionStorage.getItem("adminToken")),
  );

  const login = useCallback((accessToken, adminData) => {
    sessionStorage.setItem("adminToken", accessToken);
    setToken(accessToken);
    setAdmin(adminData);
    setIsLoading(false);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("adminToken");
    setToken(null);
    setAdmin(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!token) return;

    let active = true;

    getAdminProfile()
      .then((response) => {
        if (active) {
          setAdmin(response.data.admin);
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, logout]);

  useEffect(() => {
    const handleExpiredSession = () => {
      logout();
      toast.error("Your session has expired. Please sign in again.");
    };

    window.addEventListener("auth:expired", handleExpiredSession);
    return () =>
      window.removeEventListener("auth:expired", handleExpiredSession);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isLoading,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
