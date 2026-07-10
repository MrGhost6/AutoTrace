import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Icon from '../ui/Icon';

interface CatalogFiltersProps {
  brands: string[];
  models: string[];
  versions: string[];
  filters: {
    search: string;
    brand: string;
    model: string;
    version: string;
  };
  onChange: (filters: { search: string; brand: string; model: string; version: string }) => void;
}

export default function CatalogFilters({ brands, models, versions, filters, onChange }: CatalogFiltersProps) {
  const update = (key: string, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, mb: 3 }}>
      <TextField
        placeholder="Rechercher une marque, un modèle ou une version..."
        value={filters.search}
        onChange={(e) => update('search', e.target.value)}
        slotProps={{
          input: {
            startAdornment: <Icon name="search" size={18} style={{ marginRight: 8, color: '#94A3B8' }} />,
          },
        }}
        sx={{ flex: { md: 1 }, minWidth: 200 }}
        size="small"
      />
      <TextField
        select
        label="Marque"
        value={filters.brand}
        onChange={(e) => update('brand', e.target.value)}
        sx={{ minWidth: 160 }}
        size="small"
      >
        <MenuItem value="">Toutes</MenuItem>
        {brands.map((b) => (
          <MenuItem key={b} value={b}>{b}</MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Modèle"
        value={filters.model}
        onChange={(e) => update('model', e.target.value)}
        sx={{ minWidth: 160 }}
        size="small"
      >
        <MenuItem value="">Tous</MenuItem>
        {models.map((m) => (
          <MenuItem key={m} value={m}>{m}</MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Version"
        value={filters.version}
        onChange={(e) => update('version', e.target.value)}
        sx={{ minWidth: 160 }}
        size="small"
      >
        <MenuItem value="">Toutes</MenuItem>
        {versions.map((v) => (
          <MenuItem key={v} value={v}>{v}</MenuItem>
        ))}
      </TextField>
    </Box>
  );
}
