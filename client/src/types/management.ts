export interface EmployeeManagement {
  id: number;
  code: string;
  full_name: string;
  department_id: number;
  department: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
}

export interface CreateEmployeeRequest {
  full_name: string;
  department_id: number;
}

export interface UpdateEmployeeRequest {
  full_name?: string;
  department_id?: number;
}

export interface DepartmentManagement {
  id: number;
  name: string;
  display_name: string | null;
  role: string;
  is_active: boolean;
  employee_count: number;
}

export interface UpdateDepartmentRequest {
  name?: string;
  display_name?: string;
  is_active?: boolean;
}

export interface ChangePasswordRequest {
  password: string;
}
