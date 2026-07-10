import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Icon from '../ui/Icon';

interface ReservationSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ReservationSearch({ value, onChange }: ReservationSearchProps) {
  return (
    <TextField
      fullWidth
      placeholder="Rechercher par marque, modèle ou version..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      size="small"
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Icon name="search" size={18} color="#76777d" />
            </InputAdornment>
          ),
        },
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          bgcolor: '#fcf8fa',
          borderRadius: 1.5,
        },
      }}
    />
  );
}
