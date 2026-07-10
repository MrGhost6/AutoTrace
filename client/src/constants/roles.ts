import type { Role } from '../types/auth';

export const ROLES: Record<string, Role> = {
  ADMIN: 'ADMIN',
  LOGISTIQUE: 'LOGISTIQUE',
  CHEF_COMMERCIAL: 'CHEF_COMMERCIAL',
  COMMERCIAL: 'COMMERCIAL',
};