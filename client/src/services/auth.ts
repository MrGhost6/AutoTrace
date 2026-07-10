import api from './api';
import type {
  LoginResponse,
  EmployeeCodeResponse,
  VerifyEmployeeRequest,
  AuthEmployee,
  DepartmentInfo,
} from '../types/auth';

const TOKEN_KEY = 'autotrace_token';
const EMPLOYEE_KEY = 'autotrace_employee';
const DEPT_KEY = 'autotrace_department';
const SESSION_KEY = 'autotrace_session';

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredEmployee(): AuthEmployee | null {
  try {
    const raw = sessionStorage.getItem(EMPLOYEE_KEY);
    return raw ? (JSON.parse(raw) as AuthEmployee) : null;
  } catch {
    return null;
  }
}

export function clearAuthStorage(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(EMPLOYEE_KEY);
  sessionStorage.removeItem(DEPT_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  delete api.defaults.headers.common['Authorization'];
}

export function storeDeptInfo(data: LoginResponse): void {
  sessionStorage.setItem(DEPT_KEY, JSON.stringify(data.department));
  sessionStorage.setItem(SESSION_KEY, data.sessionToken);
}

export function getStoredDeptInfo(): DepartmentInfo | null {
  try {
    const raw = sessionStorage.getItem(DEPT_KEY);
    return raw ? (JSON.parse(raw) as DepartmentInfo) : null;
  } catch {
    return null;
  }
}

export function getStoredSessionToken(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

export const authApi = {
  login: async (name: string, password: string): Promise<LoginResponse> => {
    const res = await api.post<{ success: boolean; data: LoginResponse }>(
      '/auth/login',
      { name, password },
    );
    return res.data.data;
  },

  verifyEmployee: async (dto: VerifyEmployeeRequest): Promise<EmployeeCodeResponse> => {
    const sessionToken = getStoredSessionToken();
    const res = await api.post<{ success: boolean; data: EmployeeCodeResponse }>(
      '/auth/verify-employee',
      dto,
      {
        headers: {
          ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
        },
      },
    );
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    const token = getStoredToken();
    if (!token) return;
    try {
      await api.post('/auth/logout');
    } finally {
      clearAuthStorage();
    }
  },

  me: async (): Promise<AuthEmployee> => {
    const res = await api.get<{ success: boolean; data: { employee: AuthEmployee } }>(
      '/auth/me',
    );
    return res.data.data.employee;
  },

  setSession: (token: string, employee: AuthEmployee): void => {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(EMPLOYEE_KEY, JSON.stringify(employee));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },

  restoreSession: (): void => {
    const token = getStoredToken();
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  },
};