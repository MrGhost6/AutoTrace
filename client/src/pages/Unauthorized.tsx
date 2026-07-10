import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Icon from '../components/ui/Icon';
import { useAuth } from '../hooks/useAuth';

const REASON_MESSAGES: Record<string, string> = {
  IMPORT_PERMISSION: "Vous n'avez pas accès à la fonctionnalité d'importation.",
  SEARCH_PERMISSION: "Vous n'avez pas accès à la fonctionnalité de recherche.",
  EMPLOYEES_PERMISSION: "Vous n'avez pas accès à la gestion des employés.",
  DEPARTMENTS_PERMISSION: "Vous n'avez pas accès à la gestion des départements.",
  RESERVATION_PERMISSION: "Vous n'avez pas accès aux réservations.",
  COMING_SOON_PERMISSION: "Vous n'avez pas accès à cette fonctionnalité.",
};

export default function Unauthorized() {
  const navigate = useNavigate();
  const location = useLocation();
  const { employee } = useAuth();
  const reason = (location.state as { reason?: string } | null)?.reason;
  const description = reason ? REASON_MESSAGES[reason] : "Vous n'avez pas l'autorisation d'accéder à cette page.";

  const handleGoHome = () => {
    if (!employee) {
      navigate('/login', { replace: true });
      return;
    }
    switch (employee.role) {
      case 'ADMIN':
      case 'LOGISTIQUE':
        navigate('/', { replace: true });
        break;
      case 'CHEF_COMMERCIAL':
        navigate('/chef-commercial', { replace: true });
        break;
      case 'COMMERCIAL':
        navigate('/commercial', { replace: true });
        break;
      default:
        navigate('/login', { replace: true });
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        textAlign: 'center',
        px: 2,
        bgcolor: '#FFFFFF',
      }}
    >
      <Typography
        variant="h1"
        sx={{ fontWeight: 800, fontSize: '6rem', color: '#c6c6cd', lineHeight: 1 }}
      >
        403
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 1, mt: -2 }}>
        Accès refusé
      </Typography>
      <Typography variant="body1" sx={{ color: '#515f74', mb: 4, maxWidth: 400 }}>
        {description}
      </Typography>
      <Button
        variant="contained"
        startIcon={<Icon name="home" size={18} />}
        onClick={handleGoHome}
      >
        Retour au tableau de bord
      </Button>
    </Box>
  );
}
