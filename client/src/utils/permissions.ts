import type { Role } from '../types/auth';
import type { Permission } from '../config/permissions';
import { ROLE_PERMISSIONS } from '../config/permissions';

export function hasRole(employeeRole: Role | undefined, ...roles: Role[]): boolean {
  if (!employeeRole) return false;
  return roles.includes(employeeRole);
}

export function hasPermission(employeeRole: Role | undefined, permission: Permission): boolean {
  if (!employeeRole) return false;
  const permissions = ROLE_PERMISSIONS[employeeRole];
  return permissions.includes('ALL') || permissions.includes(permission);
}

export function canAccess(employeeRole: Role | undefined, ...allowedRoles: Role[]): boolean {
  if (!employeeRole) return false;
  return allowedRoles.includes(employeeRole);
}

export interface AuthorizationCheck {
  role?: Role;
  permission?: Permission;
  allowedRoles?: Role[];
}

export function isAuthorized({ role, permission, allowedRoles }: AuthorizationCheck): boolean {
  if (!role) return false;
  if (allowedRoles && allowedRoles.length > 0) {
    if (!canAccess(role, ...allowedRoles)) return false;
  }
  if (permission) {
    if (!hasPermission(role, permission)) return false;
  }
  return true;
}