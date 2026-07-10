import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useAuth } from '../../hooks/useAuth';
import { useNavigation } from '../../hooks/useNavigation';
import type { NavItem } from '../../config/navigation.config';
import Icon from '../ui/Icon';

const DRAWER_WIDTH = 240;

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const items = useNavigation();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleClick = async (item: NavItem) => {
    if (item.action === 'logout') {
      setLoggingOut(true);
      try {
        await logout();
      } catch {}
      return;
    }
    navigate(item.route);
    onClose();
  };

  const isActive = (item: NavItem) => {
    if (item.action === 'logout') return false;
    if (item.route === '/') return location.pathname === '/' || location.pathname.startsWith('/dashboard/');
    return location.pathname.startsWith(item.route);
  };

  const content = (
    <Box sx={{ height: '100%', bgcolor: 'rgba(246,243,245,0.85)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            bgcolor: '#131b2e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name="directions_car" size={22} color="#ffffff" />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#000000', lineHeight: 1.2 }}>
            autoTrace
          </Typography>
        </Box>
      </Box>

      <List sx={{ px: 1.5, flex: 1 }}>
        {items.map((item) => {
          const active = isActive(item);
          const isLogout = item.action === 'logout';
          return (
            <ListItemButton
              key={item.id}
              onClick={() => handleClick(item)}
              disabled={loggingOut}
              sx={{
                borderRadius: 1,
                mb: 0.25,
                py: 1.25,
                px: 1.5,
                bgcolor: active ? '#d5e3fd' : 'transparent',
                '&:hover': {
                  bgcolor: isLogout ? 'rgba(186,26,26,0.08)' : '#eae7e9',
                },
                mt: isLogout ? 'auto' : 0,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 36,
                  color: isLogout ? '#ba1a1a' : active ? '#57657b' : '#45464d',
                }}
              >
                {loggingOut && isLogout ? (
                  <CircularProgress size={20} sx={{ color: '#ba1a1a' }} />
                ) : (
                  <Icon name={item.icon} size={20} />
                )}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: '0.875rem',
                    fontWeight: active ? 600 : 400,
                    color: isLogout ? '#ba1a1a' : active ? '#57657b' : '#1b1b1d',
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );

  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: '1px solid #c6c6cd' },
        }}
      >
        {content}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            borderRight: '1px solid #c6c6cd',
            bgcolor: '#f6f3f5',
          },
        }}
      >
        {content}
      </Drawer>
    </>
  );
}
