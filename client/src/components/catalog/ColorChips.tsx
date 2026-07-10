import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import { getColorHex, getContrastText } from '../../utils/getColorHex';

interface ColorChipsProps {
  colors: string[];
}

export default function ColorChips({ colors }: ColorChipsProps) {
  const unique = [...new Set(colors.map((c) => c.trim().toLowerCase()))];

  return (
    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
      {unique.map((color) => {
        const hex = getColorHex(color);
        const textColor = getContrastText(hex);
        return (
          <Chip
            key={color}
            label={color.charAt(0).toUpperCase() + color.slice(1)}
            size="small"
            sx={{
              border: `1px solid ${hex}`,
              bgcolor: hex,
              color: textColor,
              fontWeight: 500,
              fontSize: '0.7rem',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        );
      })}
    </Stack>
  );
}
