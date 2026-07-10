import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import Icon from '../ui/Icon';

export type CatalogView = 'catalog' | 'table';

interface CatalogViewToggleProps {
  value: CatalogView;
  onChange: (view: CatalogView) => void;
}

export default function CatalogViewToggle({ value, onChange }: CatalogViewToggleProps) {
  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={(_, v) => v && onChange(v)}
      size="small"
      sx={{
        '& .MuiToggleButton-root': {
          textTransform: 'none',
          fontWeight: 600,
          px: 2,
          borderColor: '#c6c6cd',
          color: '#515f74',
          '&.Mui-selected': {
            bgcolor: '#1b1b1d',
            color: '#fff',
            '&:hover': { bgcolor: '#1F2937' },
          },
        },
      }}
    >
      <ToggleButton value="catalog">
        <Icon name="grid_view" size={16} style={{ marginRight: 6 }} />
        Vue Catalogue
      </ToggleButton>
      <ToggleButton value="table">
        <Icon name="table_chart" size={16} style={{ marginRight: 6 }} />
        Vue Tableau
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
