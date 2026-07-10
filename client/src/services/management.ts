import api from './api';
import type {
  EmployeeManagement,
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
  DepartmentManagement,
  UpdateDepartmentRequest,
  ChangePasswordRequest,
} from '../types/management';

export const employeeApi = {
  findAll: async (params?: {
    department_id?: number;
    status?: string;
    search?: string;
  }): Promise<EmployeeManagement[]> => {
    const res = await api.get<{ data: EmployeeManagement[] }>('/employees', { params });
    return res.data.data;
  },

  findOne: async (id: number): Promise<EmployeeManagement> => {
    const res = await api.get<{ data: EmployeeManagement }>(`/employees/${id}`);
    return res.data.data;
  },

  create: async (dto: CreateEmployeeRequest): Promise<{ id: number; code: string; full_name: string }> => {
    const res = await api.post<{ data: { id: number; code: string; full_name: string } }>('/employees', dto);
    return res.data.data;
  },

  update: async (id: number, dto: UpdateEmployeeRequest): Promise<EmployeeManagement> => {
    const res = await api.patch<{ data: EmployeeManagement }>(`/employees/${id}`, dto);
    return res.data.data;
  },

  activate: async (id: number): Promise<void> => {
    await api.patch<{ data: unknown }>(`/employees/${id}/activate`);
  },

  deactivate: async (id: number): Promise<void> => {
    await api.patch<{ data: unknown }>(`/employees/${id}/deactivate`);
  },
};

export const departmentApi = {
  findAll: async (): Promise<DepartmentManagement[]> => {
    const res = await api.get<{ data: DepartmentManagement[] }>('/departments');
    return res.data.data;
  },

  findOne: async (id: number): Promise<DepartmentManagement> => {
    const res = await api.get<{ data: DepartmentManagement }>(`/departments/${id}`);
    return res.data.data;
  },

  update: async (id: number, dto: UpdateDepartmentRequest): Promise<DepartmentManagement> => {
    const res = await api.patch<{ data: DepartmentManagement }>(`/departments/${id}`, dto);
    return res.data.data;
  },

  changePassword: async (id: number, dto: ChangePasswordRequest): Promise<void> => {
    await api.patch(`/departments/${id}/change-password`, dto);
  },
};
