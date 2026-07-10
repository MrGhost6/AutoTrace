import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { AuthEmployee, Role } from '../types/auth';
import { authApi, getStoredToken, getStoredEmployee, clearAuthStorage } from '../services/auth';

interface AuthContextType {
  token: string | null;
  employee: AuthEmployee | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (token: string, employee: AuthEmployee) => void;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [employee, setEmployee] = useState<AuthEmployee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = getStoredToken();
    const storedEmployee = getStoredEmployee();
    if (storedToken && storedEmployee) {
      authApi.restoreSession();
      setToken(storedToken);
      setEmployee(storedEmployee);
    }
    setLoading(false);
  }, []);

  const login = useCallback((newToken: string, newEmployee: AuthEmployee) => {
    authApi.setSession(newToken, newEmployee);
    setToken(newToken);
    setEmployee(newEmployee);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {}
    clearAuthStorage();
    setToken(null);
    setEmployee(null);
  }, []);

  const hasRole = useCallback(
    (...roles: Role[]) => {
      if (!employee) return false;
      return roles.includes(employee.role);
    },
    [employee],
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        employee,
        isAuthenticated: !!token && !!employee,
        loading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
