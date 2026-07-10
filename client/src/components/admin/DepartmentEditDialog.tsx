import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import type { DepartmentManagement } from '../../types/management';

interface DepartmentEditDialogProps {
  open: boolean;
  department: DepartmentManagement | null;
  onSave: (data: { name?: string; display_name?: string; is_active?: boolean }) => Promise<void>;
  onClose: () => void;
}

export default function DepartmentEditDialog({
  open,
  department,
  onSave,
  onClose,
}: DepartmentEditDialogProps) {
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && department) {
      setName(department.name);
      setDisplayName(department.display_name || '');
      setIsActive(department.is_active);
      setError('');
    }
  }, [open, department]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Le nom d\'utilisateur est requis');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        name: name || undefined,
        display_name: displayName || undefined,
        is_active: isActive,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  if (!department) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>
          Modifier — {department.display_name || department.name}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '20px !important' }}>
          <TextField
            label="Rôle"
            value={department.role}
            size="small"
            slotProps={{ input: { readOnly: true } }}
            sx={{ '& .MuiInputBase-root': { bgcolor: '#F1F5F9' } }}
          />

          <TextField
            label="Nom d'utilisateur (login)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            size="small"
          />

          <TextField
            label="Nom d'affichage"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            size="small"
          />

          <FormControl size="small">
            <InputLabel>Statut</InputLabel>
            <Select
              value={isActive ? 'active' : 'inactive'}
              label="Statut"
              onChange={(e) => setIsActive(e.target.value === 'active')}
            >
              <MenuItem value="active">Actif</MenuItem>
              <MenuItem value="inactive">Inactif</MenuItem>
            </Select>
          </FormControl>

          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? <CircularProgress size={20} /> : 'Enregistrer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
