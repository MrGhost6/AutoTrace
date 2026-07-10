import { useRef, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import AppBarTop from './AppBarTop';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';

const DRAWER_WIDTH = 240;

export default function BaseLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = 'fadeInUp 0.3s ease both';
  }, [location.pathname]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#fcf8fa' }}>
      <AppBarTop onMenuToggle={() => setMobileOpen(!mobileOpen)} />
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <MobileBottomNav />
      <Box
        component="main"
        ref={containerRef}
        sx={{
          flexGrow: 1,
          ml: { md: `${DRAWER_WIDTH}px` },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          p: { xs: 2, md: 3 },
          pb: { xs: '80px', md: 3 },
          maxWidth: '1440px',
          animation: 'fadeInUp 0.3s ease both',
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important' }} />
        <Outlet />
      </Box>
    </Box>
  );
}
