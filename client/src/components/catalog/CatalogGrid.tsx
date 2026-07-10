import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CatalogCard from './CatalogCard';
import type { CatalogItem } from '../../types/catalog';

interface CatalogGridProps {
  items: CatalogItem[];
}

export default function CatalogGrid({ items }: CatalogGridProps) {
  if (items.length === 0) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="body1" sx={{ color: '#64748B' }}>
          Aucun véhicule trouvé.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      {items.map((item) => (
        <Grid key={item.id} item xs={12} sm={6} lg={4} xl={3}>
          <CatalogCard item={item} allItems={items} />
        </Grid>
      ))}
    </Grid>
  );
}
