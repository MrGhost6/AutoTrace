import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LayoutShell from './components/layout/LayoutShell';
import AuthLayout from './layouts/AuthLayout';
import Login from './pages/Login';
import EmployeeCode from './pages/EmployeeCode';
import Accueil from './pages/Accueil';
import Importer from './pages/Importer';
import Recherche from './pages/Recherche';
import Resultat from './pages/Resultat';
import Historique from './pages/Historique';
import Parametres from './pages/Parametres';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import Employees from './pages/admin/Employees';
import Departments from './pages/admin/Departments';
import ActivityJournal from './pages/admin/ActivityJournal';
import CatalogImages from './pages/admin/CatalogImages';
import ReservationsManagement from './pages/logistique/ReservationsManagement';
import ReservationSupervision from './pages/admin/ReservationSupervision';
import MyReservations from './pages/chef-commercial/MyReservations';
import ChefCommercialDashboard from './pages/chef-commercial/ChefCommercialDashboard';
import CatalogPage from './pages/catalog/CatalogPage';
import CatalogPdfPage from './pages/catalog/CatalogPdfPage';
import NotificationCenter from './pages/NotificationCenter';
import PermissionGuard from './components/guards/PermissionGuard';
import { useAuth } from './hooks/useAuth';
import type { Permission } from './config/permissions';

function AuthGuard() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

function DashboardRedirect() {
  const { employee } = useAuth();
  if (!employee) return <Navigate to="/login" replace />;
  switch (employee.role) {
    case 'ADMIN':
      return <Navigate to="/dashboard/admin" replace />;
    case 'LOGISTIQUE':
      return <Navigate to="/dashboard/logistique" replace />;
    case 'CHEF_COMMERCIAL':
      return <Navigate to="/chef-commercial" replace />;
    case 'COMMERCIAL':
      return <Navigate to="/commercial" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

function ComingSoon() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        À venir
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Cette fonctionnalité sera bientôt disponible.
      </Typography>
    </Box>
  );
}

export const router = createBrowserRouter([
  // Public auth routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/employee-code', element: <EmployeeCode /> },
    ],
  },

  {
    element: <AuthGuard />,
    children: [

      {
        element: <LayoutShell />,
        children: [
          { index: true, element: <DashboardRedirect /> },
          { path: 'dashboard/admin', element: <PermissionGuard allowedRoles={['ADMIN']}><Accueil /></PermissionGuard> },
          { path: 'dashboard/logistique', element: <PermissionGuard allowedRoles={['LOGISTIQUE']}><Accueil /></PermissionGuard> },
          { path: 'importer', element: <PermissionGuard permission={'IMPORT' as Permission} reason="IMPORT_PERMISSION"><Importer /></PermissionGuard> },
          { path: 'recherche', element: <PermissionGuard permission={'SEARCH' as Permission} reason="SEARCH_PERMISSION"><Recherche /></PermissionGuard> },
          { path: 'resultat/:id', element: <PermissionGuard permission={'SEARCH' as Permission} reason="SEARCH_PERMISSION"><Resultat /></PermissionGuard> },
          { path: 'historique', element: <PermissionGuard permission={'SEARCH' as Permission} reason="SEARCH_PERMISSION"><Historique /></PermissionGuard> },
          { path: 'parametres', element: <PermissionGuard permission={'PROFILE' as Permission}><Parametres /></PermissionGuard> },
          { path: 'notifications', element: <PermissionGuard permission={'NOTIFICATIONS' as Permission}><NotificationCenter /></PermissionGuard> },
          { path: 'admin/employes', element: <PermissionGuard allowedRoles={['ADMIN']} permission={'EMPLOYEES' as Permission} reason="EMPLOYEES_PERMISSION"><Employees /></PermissionGuard> },
          { path: 'admin/departements', element: <PermissionGuard allowedRoles={['ADMIN']} permission={'DEPARTMENTS' as Permission} reason="DEPARTMENTS_PERMISSION"><Departments /></PermissionGuard> },
          { path: 'admin/catalog-images', element: <PermissionGuard allowedRoles={['ADMIN']} permission={'CATALOG_IMAGES' as Permission} reason="CATALOG_IMAGES_PERMISSION"><CatalogImages /></PermissionGuard> },
          { path: 'journal-activite', element: <PermissionGuard allowedRoles={['ADMIN']} permission={'ACTIVITY_LOG' as Permission} reason="ACTIVITY_LOG_PERMISSION"><ActivityJournal /></PermissionGuard> },
          { path: 'admin/reservations', element: <PermissionGuard allowedRoles={['ADMIN']} permission={'RESERVATION_MANAGEMENT' as Permission} reason="RESERVATION_MANAGEMENT_PERMISSION"><ReservationSupervision /></PermissionGuard> },
          { path: 'reservations', element: <PermissionGuard allowedRoles={['LOGISTIQUE', 'ADMIN']} permission={'RESERVATION_MANAGEMENT' as Permission} reason="RESERVATION_MANAGEMENT_PERMISSION"><ReservationsManagement /></PermissionGuard> },
          { path: 'chef-commercial', element: <PermissionGuard allowedRoles={['CHEF_COMMERCIAL']} permission={'RESERVATION' as Permission} reason="RESERVATION_PERMISSION"><MyReservations /></PermissionGuard> },
          { path: 'catalogue', element: <PermissionGuard allowedRoles={['ADMIN', 'LOGISTIQUE']} permission={'CATALOGUE' as Permission} reason="CATALOGUE_PERMISSION"><CatalogPage /></PermissionGuard> },
          { path: 'catalogue-pdf', element: <PermissionGuard allowedRoles={['ADMIN', 'LOGISTIQUE']} permission={'CATALOGUE' as Permission} reason="CATALOGUE_PERMISSION"><CatalogPdfPage /></PermissionGuard> },
          { path: 'catalogue-reservation', element: <PermissionGuard allowedRoles={['CHEF_COMMERCIAL', 'ADMIN']} permission={'CATALOGUE' as Permission} reason="CATALOGUE_PERMISSION"><ChefCommercialDashboard /></PermissionGuard> },
          { path: 'chef-commercial/reservations', element: <PermissionGuard allowedRoles={['CHEF_COMMERCIAL', 'ADMIN']} permission={'CATALOGUE' as Permission} reason="CATALOGUE_PERMISSION"><ChefCommercialDashboard /></PermissionGuard> },
          { path: 'commercial', element: <PermissionGuard allowedRoles={['COMMERCIAL']} permission={'COMING_SOON' as Permission} reason="COMING_SOON_PERMISSION"><ComingSoon /></PermissionGuard> },
          { path: '*', element: <Navigate to="/404" replace /> },
        ],
      },

      { path: '/403', element: <Unauthorized /> },
      { path: '/404', element: <NotFound /> },
    ],
  },
]);
