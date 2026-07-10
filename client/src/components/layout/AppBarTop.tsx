import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuth } from '../../hooks/useAuth';
import { notificationsApi } from '../../services/api';
import Icon from '../ui/Icon';

interface AppBarTopProps {
  onMenuToggle: () => void;
}

export default function AppBarTop({ onMenuToggle }: AppBarTopProps) {
  const navigate = useNavigate();
  const { employee, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = useCallback(async () => {
    if (!employee) return;
    try {
      const count = await notificationsApi.getUnreadCount();
      setUnreadCount(count);
    } catch { }
  }, [employee]);

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [fetchUnread]);

  const handleLogout = async () => {
    setAnchorEl(null);
    setLoggingOut(true);
    try {
      await logout();
    } catch { }
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: 'rgba(255,255,255,0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(198,198,205,0.5)',
        zIndex: (t) => t.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 3 }, minHeight: '64px !important' }}>
        <IconButton
          edge="start"
          onClick={onMenuToggle}
          sx={{ display: { md: 'none' }, mr: 1, color: '#1b1b1d' }}
        >
          <Icon name="menu" size={22} />
        </IconButton>

        <Box sx={{ flexGrow: 1 }} />

        {employee && (
          <Tooltip title={`Notifications (${unreadCount})`}>
            <IconButton
              onClick={() => navigate('/notifications')}
              sx={{ color: '#45464d', mr: 1 }}
            >
              <Badge badgeContent={unreadCount} color="error" max={99}>
                <Icon name="notifications" size={22} />
              </Badge>
            </IconButton>
          </Tooltip>
        )}

        {employee && (
          <>
            <Tooltip title="Mon Profil">
              <IconButton
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{ color: '#45464d', gap: 1 }}
                disabled={loggingOut}
              >
                <Icon name="person" size={20} />
                <Typography
                  variant="body2"
                  sx={{
                    display: { xs: 'none', sm: 'block' },
                    fontWeight: 500,
                    color: '#45464d',
                  }}
                >
                  {employee.full_name}
                </Typography>
                <Chip
                  label={employee.code}
                  size="small"
                  sx={{
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    height: 22,
                    bgcolor: '#d5e3fd',
                    color: '#57657b',
                  }}
                />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorEl}
              open={!!anchorEl}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <MenuItem disabled sx={{ opacity: 1 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {employee.full_name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {employee.department} — {employee.code}
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/parametres'); }}>
                <ListItemIcon>
                  <Icon name="person" size={18} />
                </ListItemIcon>
                <Typography variant="body2">Mon Profil</Typography>
              </MenuItem>
              <MenuItem onClick={handleLogout} disabled={loggingOut}>
                <ListItemIcon>
                  {loggingOut ? (
                    <CircularProgress size={18} />
                  ) : (
                    <Icon name="logout" size={18} />
                  )}
                </ListItemIcon>
                <Typography variant="body2">Déconnexion</Typography>
              </MenuItem>
            </Menu>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
