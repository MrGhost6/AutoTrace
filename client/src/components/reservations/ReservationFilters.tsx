import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Icon from '../ui/Icon';

export interface FilterState {
  brand: string;
  model: string;
  version: string;
  color: string;
}

interface ReservationFiltersProps {
  values: FilterState;
  brands: string[];
  models: string[];
  versions: string[];
  colors: string[];
  onChange: (values: FilterState) => void;
  onReset: () => void;
}

export default function ReservationFilters({
  values,
  brands,
  models,
  versions,
  colors,
  onChange,
  onReset,
}: ReservationFiltersProps) {
  const hasActive = values.brand || values.model || values.version || values.color;

  return (
    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Marque</InputLabel>
        <Select
          value={values.brand}
          label="Marque"
          onChange={(e) => onChange({ ...values, brand: e.target.value })}
        >
          <MenuItem value="">Toutes</MenuItem>
          {brands.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Modèle</InputLabel>
        <Select
          value={values.model}
          label="Modèle"
          onChange={(e) => onChange({ ...values, model: e.target.value })}
        >
          <MenuItem value="">Tous</MenuItem>
          {models.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Version</InputLabel>
        <Select
          value={values.version}
          label="Version"
          onChange={(e) => onChange({ ...values, version: e.target.value })}
        >
          <MenuItem value="">Toutes</MenuItem>
          {versions.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Couleur</InputLabel>
        <Select
          value={values.color}
          label="Couleur"
          onChange={(e) => onChange({ ...values, color: e.target.value })}
        >
          <MenuItem value="">Toutes</MenuItem>
          {colors.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </Select>
      </FormControl>

      <Button
        variant="text"
        size="small"
        startIcon={<Icon name="refresh" size={15} />}
        onClick={onReset}
        disabled={!hasActive}
        sx={{ whiteSpace: 'nowrap', textTransform: 'none', fontWeight: 600 }}
      >
        Réinitialiser
      </Button>
    </Box>
  );
}
