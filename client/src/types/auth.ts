export type Role = 'COMMERCIAL' | 'CHEF_COMMERCIAL' | 'LOGISTIQUE' | 'ADMIN';

export interface DepartmentInfo {
  id: number;
  name: string;
  displayName?: string;
  role: Role;
}

export interface LoginResponse {
  sessionToken: string;
  department: DepartmentInfo;
}

export interface VerifyEmployeeRequest {
  employeeCode: string;
}

export interface AuthEmployee {
  id: number;
  code: string;
  full_name: string;
  department: string;
  role: Role;
}

export interface EmployeeCodeResponse {
  token: string;
  employee: AuthEmployee;
}

export interface JwtPayload {
  employeeId: number;
  departmentId: number;
  role: Role;
  employeeCode: string;
  fullName: string;
}

export interface AuthState {
  token: string | null;
  employee: AuthEmployee | null;
  isAuthenticated: boolean;
  loading: boolean;
}