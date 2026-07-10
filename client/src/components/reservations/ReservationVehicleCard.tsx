import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import VehicleImage from '../catalog/VehicleImage';
import ColorChips from '../catalog/ColorChips';
import type { CommercialCatalogue, Model, Version } from '../../types/catalog-commercial';

export interface VehicleCardEntry {
  brand: string;
  model: string;
  version: string;
  quantity: number;
  modelName: string;
  modelData: Model;
  versionData: Version;
  vehicleIds: number[];
}

interface ReservationVehicleCardProps {
  entry: VehicleCardEntry;
  onReserve: (entry: VehicleCardEntry) => void;
}

export default function ReservationVehicleCard({ entry, onReserve }: ReservationVehicleCardProps) {
  const colors = entry.versionData.colors.map((c) => c.name);

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: '#E2E8F0',
        borderRadius: 2,
        transition: 'box-shadow 0.2s, border-color 0.2s',
        '&:hover': {
          borderColor: '#CBD5E1',
          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <VehicleImage brand={entry.brand} model={entry.model} />

      <CardContent sx={{ px: 2, pt: 2, pb: '12px !important', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography
          variant="caption"
          sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}
        >
          {entry.brand}
        </Typography>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, mt: 0.25 }}>
          {entry.model}
        </Typography>

        <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500, mb: 0.5 }}>
          {entry.version}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: entry.quantity > 0 ? '#22C55E' : '#EF4444',
              flexShrink: 0,
            }}
          />
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            {entry.quantity > 0 ? 'Disponible' : 'Indisponible'}
          </Typography>
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 0.5 }}>
          {entry.quantity}
          <Typography component="span" variant="body2" sx={{ color: '#64748B', fontWeight: 400, ml: 0.75 }}>
            véhicule{entry.quantity > 1 ? 's' : ''}
          </Typography>
        </Typography>

        {colors.length > 0 && (
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 500, display: 'block', mb: 0.5 }}>
              Couleurs
            </Typography>
            <ColorChips colors={colors} />
          </Box>
        )}

        <Box sx={{ mt: 'auto' }}>
          <Button
            variant="contained"
            size="small"
            fullWidth
            disabled={entry.quantity === 0}
            onClick={() => onReserve(entry)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
          >
            Réserver
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
