import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Icon from '../components/ui/Icon';

export default function Resultat() {
  const navigate = useNavigate();

  return (
    <Box>
      <Button
        startIcon={<Icon name="arrow_back" size={18} />}
        onClick={() => navigate('/recherche')}
        sx={{ mb: 3, color: '#45464d' }}
      >
        Retour à la recherche
      </Button>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>
        Résultat
      </Typography>
      <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>
        Détails du véhicule
      </Typography>
    </Box>
  );
}
