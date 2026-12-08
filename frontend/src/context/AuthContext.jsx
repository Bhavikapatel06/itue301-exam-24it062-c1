import { createContext, useCallback, useContext, useState } from "react";

export const AuthContext = createContext(null);

function getStoredCustomer() {
  try {
    const raw = localStorage.getItem("swiftparcel_customer");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(getStoredCustomer);
  const [token, setToken] = useState(() => localStorage.getItem("swiftparcel_token"));
  const [role, setRole] = useState(() => getStoredCustomer()?.role || null);

  const login = useCallback((customerData, authToken) => {
    const userRole = customerData?.role || "customer";
    setCustomer(customerData);
    setToken(authToken);
    setRole(userRole);
    localStorage.setItem("swiftparcel_customer", JSON.stringify(customerData));
    localStorage.setItem("swiftparcel_token", authToken);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem("swiftparcel_customer");
    localStorage.removeItem("swiftparcel_token");
  }, []);

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
