import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Icon from '../ui/Icon';
import type { Vehicle } from '../../types';

interface ReservationDialogProps {
  open: boolean;
  vehicle: Vehicle;
  employeeName: string;
  onClose: () => void;
  onConfirm: (remarks: string) => Promise<void>;
}

export default function ReservationDialog({ open, vehicle, employeeName, onClose, onConfirm }: ReservationDialogProps) {
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(remarks);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setRemarks('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: '#1b1b1d', pb: 1 }}>
        Créer une réservation
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#fcf8fa', border: '1px solid #c6c6cd' }}>
            <Icon name="directions_car" size={20} color="#64748B" />
            <Box>
              <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Véhicule</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{vehicle.vin}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#fcf8fa', border: '1px solid #c6c6cd' }}>
            <Icon name="location_on" size={20} color="#64748B" />
            <Box>
              <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Emplacement actuel</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{vehicle.current_emplacement || 'Non localisé'}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#fcf8fa', border: '1px solid #c6c6cd' }}>
            <Icon name="person" size={20} color="#64748B" />
            <Box>
              <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500 }}>Demandeur</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>{employeeName}</Typography>
            </Box>
          </Box>
          <TextField
            label="Remarques (optionnel)"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            multiline
            rows={3}
            fullWidth
            disabled={submitting}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2, pt: 0, gap: 1 }}>
        <Button onClick={handleClose} disabled={submitting} sx={{ color: '#515f74' }}>
          Annuler
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} /> : undefined}
        >
          {submitting ? 'Création...' : 'Confirmer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
