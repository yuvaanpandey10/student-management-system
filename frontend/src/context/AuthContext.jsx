import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    sessionStorage.getItem("adminToken"),
  );

  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    if (!token) {
      sessionStorage.removeItem("adminToken");
      setAdmin(null);
    }
  }, [token]);

  const login = (accessToken, adminData) => {
    sessionStorage.setItem("adminToken", accessToken);
    setToken(accessToken);
    setAdmin(adminData);
  };

  const logout = () => {
    sessionStorage.removeItem("adminToken");
    setToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
