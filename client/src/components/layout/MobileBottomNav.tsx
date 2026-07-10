import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useAuth } from '../../hooks/useAuth';
import Icon from '../ui/Icon';

interface TabDef {
  label: string;
  icon: string;
  activeIcon?: string;
  route: string;
  routes: string[];
}

export default function MobileBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { employee } = useAuth();

  const tabs: TabDef[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: employee?.role === 'ADMIN' ? '/dashboard/admin' : '/dashboard/logistique',
      routes: ['/dashboard/admin', '/dashboard/logistique'],
    },
    {
      label: 'Catalogue',
      icon: 'directions_car',
      route: '/catalogue',
      routes: ['/catalogue'],
    },
    {
      label: 'Stock',
      icon: 'inventory_2',
      route: '/recherche',
      routes: ['/recherche', '/resultat'],
    },
    {
      label: 'Réservations',
      icon: 'event_available',
      route: employee?.role === 'ADMIN' ? '/admin/reservations' : '/reservations',
      routes: ['/admin/reservations', '/reservations', '/chef-commercial'],
    },
    {
      label: 'Profil',
      icon: 'person',
      route: '/parametres',
      routes: ['/parametres'],
    },
  ];

  const isActive = (tab: TabDef) => tab.routes.some(r => location.pathname.startsWith(r));

  return (
    <Box
      sx={{
        display: { xs: 'flex', md: 'none' },
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 64,
        bgcolor: '#fcf8fa',
        borderTop: '1px solid #c6c6cd',
        zIndex: 1200,
        justifyContent: 'space-around',
        alignItems: 'center',
        px: 1,
        pb: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {tabs.map((tab) => {
        const active = isActive(tab);
        return (
          <Box
            key={tab.label}
            onClick={() => navigate(tab.route)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.25,
              minWidth: 48,
              minHeight: 48,
              px: active ? 2 : 1,
              py: 0.5,
              borderRadius: 3,
              bgcolor: active ? '#d5e3fd' : 'transparent',
              color: active ? '#57657b' : '#76777d',
              transition: 'all 0.2s',
              cursor: 'pointer',
              userSelect: 'none',
              '&:active': { transform: 'scale(0.95)' },
            }}
          >
            <Icon name={tab.icon} size={22} color={active ? '#57657b' : '#76777d'} fill={active} />
            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: active ? 600 : 500,
                lineHeight: 1,
                color: active ? '#57657b' : '#76777d',
              }}
            >
              {tab.label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
