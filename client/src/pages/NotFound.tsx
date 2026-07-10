import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Icon from '../components/ui/Icon';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        textAlign: 'center',
        px: 2,
      }}
    >
      <Typography
        variant="h1"
        sx={{ fontWeight: 800, fontSize: '6rem', color: '#c6c6cd', lineHeight: 1 }}
      >
        404
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 1, mt: -2 }}>
        Page introuvable
      </Typography>
      <Typography variant="body1" sx={{ color: '#515f74', mb: 4, maxWidth: 400 }}>
        La page que vous recherchez n'existe pas ou a été déplacée.
      </Typography>
      <Button
        variant="contained"
        startIcon={<Icon name="home" size={18} />}
        onClick={() => navigate('/')}
      >
        Retour à l'accueil
      </Button>
    </Box>
  );
}
