import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { NAVIGATION_CONFIG } from '../config/navigation.config';
import { canAccess } from '../utils/permissions';

export function useNavigation() {
  const { employee } = useAuth();

  const items = useMemo(() => {
    if (!employee) return [];
    return NAVIGATION_CONFIG.filter((item) => canAccess(employee.role, ...item.allowedRoles));
  }, [employee]);

  return items;
}