import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

import ReservationPdfUpload from './ReservationPdfUpload';
import type { VehicleCardEntry } from './ReservationVehicleCard';
import { getVehicleImageUrl } from '../../utils/getVehicleImage';

interface ReservationDialogProps {
  open: boolean;
  entry: VehicleCardEntry | null;
  onClose: () => void;
  onSubmit: (data: {
    quantity: number;
    comment: string;
    priority: 'normal' | 'urgent';
    pdfFile: File | null;
  }) => Promise<void>;
}

export default function ReservationDialog({
  open,
  entry,
  onClose,
  onSubmit,
}: ReservationDialogProps) {
  const [quantity, setQuantity] = useState(1);
  const [comment, setComment] = useState('');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [pdfFile, setPdfFile] = useState<{ file: File; name: string; size: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!entry) return;
    if (quantity < 1 || quantity > entry.quantity) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ quantity, comment, priority, pdfFile: pdfFile?.file ?? null });
      setQuantity(1);
      setComment('');
      setPriority('normal');
      setPdfFile(null);
    } catch (e: any) {
      setError(e?.message || 'Impossible de créer la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  if (!entry) return null;

  const colors = entry.versionData.colors.map((c) => c.name);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: '#0F172A', pb: 1 }}>
        Nouvelle réservation
      </DialogTitle>

      <DialogContent sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              p: 2,
              borderRadius: 2,
              bgcolor: '#F8FAFC',
              border: '1px solid #E2E8F0',
            }}
          >
            <Box
              sx={{
                width: 100,
                height: 70,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: '#F1F5F9',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box
                component="img"
                src={getVehicleImageUrl(entry.brand, entry.model)}
                alt={`${entry.brand} ${entry.model}`}
                sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                onError={(e: any) => {
                  e.target.style.display = 'none';
                }}
              />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {entry.brand}
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                {entry.model}
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500 }}>
                {entry.version}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 500 }}>
                    Disponible
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {entry.quantity} véhicule{entry.quantity > 1 ? 's' : ''}
                  </Typography>
                </Box>
                {colors.length > 0 && (
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 500 }}>
                      Couleurs
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#475569' }}>
                      {colors.join(', ')}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>

          <TextField
            label="Quantité"
            type="number"
            value={quantity}
            onChange={(e) => {
              const val = Math.min(Math.max(1, parseInt(e.target.value) || 1), entry.quantity);
              setQuantity(val);
            }}
            size="small"
            slotProps={{ htmlInput: { min: 1, max: entry.quantity } }}
            helperText={`Max: ${entry.quantity}`}
          />

          <TextField
            label="Commentaire (Optionnel)"
            multiline
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            size="small"
          />

          <FormControl size="small">
            <InputLabel>Priorité</InputLabel>
            <Select
              value={priority}
              label="Priorité"
              onChange={(e) => setPriority(e.target.value as 'normal' | 'urgent')}
            >
              <MenuItem value="normal">Normal</MenuItem>
              <MenuItem value="urgent">Urgent</MenuItem>
            </Select>
          </FormControl>

          <ReservationPdfUpload
            value={pdfFile}
            onChange={setPdfFile}
          />

          {error && (
            <Alert severity="error" sx={{ py: 0, '& .MuiAlert-message': { py: 1 } }}>
              {error}
            </Alert>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2, pt: 0, gap: 1 }}>
        <Button onClick={handleClose} disabled={submitting} sx={{ color: '#64748B' }}>
          Annuler
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={submitting || quantity < 1}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
        >
          {submitting ? 'Création...' : 'Confirmer la réservation'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
