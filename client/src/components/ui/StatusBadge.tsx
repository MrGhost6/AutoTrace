import Chip from '@mui/material/Chip';
import Icon from './Icon';

interface StatusBadgeProps {
  status: string;
}

const statusConfig: Record<string, { color: 'success' | 'error' | 'warning' | 'info' | 'default'; icon: string }> = {
  'Trouvé': { color: 'success', icon: 'check_circle' },
  'Disponible': { color: 'success', icon: 'check_circle' },
  'SUCCESS': { color: 'success', icon: 'check_circle' },
  'Introuvable': { color: 'error', icon: 'cancel' },
  'Non reçu': { color: 'warning', icon: 'schedule' },
  'Sorti': { color: 'warning', icon: 'schedule' },
  'Prêt': { color: 'info', icon: 'check_circle' },
  'Valide': { color: 'success', icon: 'check_circle' },
  'EN_ATTENTE': { color: 'warning', icon: 'schedule' },
  'APPROUVEE': { color: 'success', icon: 'check_circle' },
  'REFUSEE': { color: 'error', icon: 'cancel' },
  'EXPIREE': { color: 'default', icon: 'block' },
  'TERMINEE': { color: 'info', icon: 'check_circle' },
  'PENDING': { color: 'warning', icon: 'schedule' },
  'APPROVED': { color: 'success', icon: 'check_circle' },
  'REJECTED': { color: 'error', icon: 'cancel' },
  'EXPIRED': { color: 'default', icon: 'block' },
  'COMPLETED': { color: 'info', icon: 'check_circle' },
  'NONE': { color: 'default', icon: 'block' },
};

const statusLabels: Record<string, string> = {
  'EN_ATTENTE': 'En attente',
  'APPROUVEE': 'Approuvée',
  'REFUSEE': 'Refusée',
  'EXPIREE': 'Expirée',
  'TERMINEE': 'Terminée',
  'PENDING': 'En attente',
  'APPROVED': 'Approuvée',
  'REJECTED': 'Refusée',
  'EXPIRED': 'Expirée',
  'COMPLETED': 'Terminée',
  'NONE': 'Aucun',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || { color: 'info' as const, icon: 'check_circle' };
  const label = statusLabels[status] || status;
  return (
    <Chip
      icon={<Icon name={config.icon} size={16} />}
      label={label}
      color={config.color}
      size="small"
      variant="filled"
      sx={{
        fontWeight: 600,
        fontSize: '0.8125rem',
        px: 0.5,
        '& .MuiChip-icon': { fontSize: 16, ml: 0.5 },
      }}
    />
  );
}
