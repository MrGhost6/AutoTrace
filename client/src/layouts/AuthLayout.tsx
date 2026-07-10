import { Outlet } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Icon from '../components/ui/Icon';

const BG_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDBUNOLxZhCkw28VHyzjiIbSodXO9r1LqJJqsXF0wq-t6Ef8p_3tn6Mu2hSLB-xiZKYj6pqvJk2bNgCKhk-Zs1tHPCFJwlOG6NyEDuf0MAhKnUNapgRcXLV_PbRMVGvpD72xYWTRhKwr1nxekKKPuA00C9Qaguec5-kYotidKIOZED_0jMW5ejFEP14m_5hh-nQX-Z8OLNkCBAoNBpWGJYCb43bCJXGRBtAys-gBWqmovuCOuv82rmT1h0ARLM11wzAEJcLq46Ug5W_';

export default function AuthLayout() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          backgroundImage: `url(${BG_IMAGE})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background: 'linear-gradient(rgba(252,248,250,0.85), rgba(252,248,250,0.95))',
          backdropFilter: 'blur(4px)',
        }}
      />
      <Card
        sx={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 440,
          p: { xs: 3, sm: 4 },
          borderRadius: 1,
          boxShadow: '0px 4px 12px rgba(15, 23, 42, 0.08)',
          border: '1px solid #c6c6cd',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Box sx={{ mb: 2.5, textAlign: 'center' }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 1,
              bgcolor: '#131b2e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5,
            }}
          >
            <Icon name="directions_car" size={32} color="#ffffff" />
          </Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: '1.5rem',
              color: '#000000',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
            }}
          >
            autoTrace
          </Typography>
        </Box>
        <Outlet />
      </Card>
    </Box>
  );
}
