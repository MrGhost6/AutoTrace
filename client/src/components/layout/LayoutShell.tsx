import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import AdminLayout from './AdminLayout';
import LogistiqueLayout from './LogistiqueLayout';
import ChefCommercialLayout from './ChefCommercialLayout';
import CommercialLayout from './CommercialLayout';

export default function LayoutShell() {
  const { employee } = useAuth();

  if (!employee) {
    return <Navigate to="/login" replace />;
  }

  switch (employee.role) {
    case 'ADMIN':
      return <AdminLayout />;
    case 'LOGISTIQUE':
      return <LogistiqueLayout />;
    case 'CHEF_COMMERCIAL':
      return <ChefCommercialLayout />;
    case 'COMMERCIAL':
      return <CommercialLayout />;
    default:
      return <Navigate to="/login" replace />;
  }
}