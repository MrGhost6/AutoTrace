import type { ReactElement } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Icon from '../ui/Icon';

interface DashboardErrorProps {
  message?: string;
  onRetry?: () => void;
}

export default function DashboardError({ message = 'Impossible de charger les données.', onRetry }: DashboardErrorProps): ReactElement {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, textAlign: 'center' }}>
      <Icon name="warning" size={48} color="#ba1a1a" style={{ marginBottom: 16 }} />
      <Typography variant="h6" sx={{ fontWeight: 600, color: '#1b1b1d', mb: 1 }}>
        Erreur
      </Typography>
      <Typography variant="body2" sx={{ color: '#45464d', mb: 3, maxWidth: 400 }}>
        {message}
      </Typography>
      {onRetry && (
        <Button variant="contained" startIcon={<Icon name="refresh" size={18} />} onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </Box>
  );
}
