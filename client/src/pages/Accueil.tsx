import { useAuth } from '../hooks/useAuth';
import AdminDashboard from './admin/AdminDashboard';
import LogistiqueDashboard from './logistique/LogistiqueDashboard';

export default function Accueil() {
  const { employee } = useAuth();

  if (employee?.role === 'LOGISTIQUE') return <LogistiqueDashboard />;

  return <AdminDashboard />;
}
