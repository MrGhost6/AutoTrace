import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Icon from '../ui/Icon';
import ReservationVehicleCard from './ReservationVehicleCard';
import type { VehicleCardEntry } from './ReservationVehicleCard';

interface ReservationCatalogGridProps {
  entries: VehicleCardEntry[];
  onReserve: (entry: VehicleCardEntry) => void;
  loading?: boolean;
}

export default function ReservationCatalogGrid({
  entries,
  onReserve,
  loading,
}: ReservationCatalogGridProps) {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <Typography variant="body2" sx={{ color: '#76777d' }}>
          Chargement...
        </Typography>
      </Box>
    );
  }

  if (entries.length === 0) {
    return (
      <Box sx={{ py: 12, textAlign: 'center' }}>
        <Icon name="directions_car" size={48} color="#c6c6cd" style={{ marginBottom: 16 }} />
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#45464d', mb: 0.5 }}>
          Aucun véhicule trouvé
        </Typography>
        <Typography variant="body2" sx={{ color: '#76777d' }}>
          Essayez de modifier vos filtres ou votre recherche.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {entries.map((entry) => (
        <Grid
          key={`${entry.brand}|${entry.model}|${entry.version}`}
          item
          xs={12}
          sm={6}
          md={4}
          lg={3}
        >
          <ReservationVehicleCard entry={entry} onReserve={onReserve} />
        </Grid>
      ))}
    </Grid>
  );
}
