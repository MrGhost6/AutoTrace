import { Navigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuth } from '../../hooks/useAuth';
import { isAuthorized } from '../../utils/permissions';
import type { Permission } from '../../config/permissions';
import type { Role } from '../../types/auth';

interface PermissionGuardProps {
  permission?: Permission;
  allowedRoles?: Role[];
  reason?: string;
  children: React.ReactNode;
}

export default function PermissionGuard({ permission, allowedRoles, reason, children }: PermissionGuardProps) {
  const { employee, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated || !employee) {
    return <Navigate to="/login" replace />;
  }

  const authorized = isAuthorized({ role: employee.role, permission, allowedRoles });

  if (!authorized) {
    return <Navigate to="/403" state={{ reason }} replace />;
  }

  return <>{children}</>;
}
