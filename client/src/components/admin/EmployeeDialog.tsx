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

interface EmployeeFormData {
  full_name: string;
  department_id: number;
}

interface EmployeeDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData?: EmployeeFormData & { code?: string };
  departments: DepartmentManagement[];
  onSave: (data: EmployeeFormData) => Promise<void>;
  onClose: () => void;
}

export default function EmployeeDialog({
  open,
  mode,
  initialData,
  departments,
  onSave,
  onClose,
}: EmployeeDialogProps) {
  const [form, setForm] = useState<EmployeeFormData>({
    full_name: '',
    department_id: departments[0]?.id ?? 1,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setForm({
          full_name: initialData.full_name,
          department_id: initialData.department_id,
        });
      } else {
        setForm({
          full_name: '',
          department_id: departments[0]?.id ?? 1,
        });
      }
      setError('');
    }
  }, [open, initialData, departments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim()) {
      setError('Le nom complet est requis');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {mode === 'create' ? 'Ajouter un employé' : "Modifier l'employé"}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '20px !important' }}>
          {initialData?.code && (
            <TextField
              label="Code employé"
              value={initialData.code}
              size="small"
              slotProps={{ input: { readOnly: true } }}
              sx={{ '& .MuiInputBase-root': { bgcolor: '#F1F5F9' } }}
            />
          )}

          <TextField
            label="Nom complet"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
            size="small"
          />

          <FormControl size="small" required>
            <InputLabel>Département</InputLabel>
            <Select
              value={form.department_id}
              label="Département"
              onChange={(e) => setForm({ ...form, department_id: +e.target.value })}
            >
              {departments.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.display_name || d.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? <CircularProgress size={20} /> : mode === 'create' ? 'Créer' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
