import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import VehicleImage from './VehicleImage';
import ColorChips from './ColorChips';
import CatalogDetailsDialog from './CatalogDetailsDialog';
import type { CatalogItem } from '../../types/catalog';

interface CatalogCardProps {
  item: CatalogItem;
  allItems: CatalogItem[];
}

export default function CatalogCard({ item, allItems }: CatalogCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Card
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: '#E2E8F0',
          borderRadius: 2,
          transition: 'box-shadow 0.2s, border-color 0.2s',
          '&:hover': {
            borderColor: '#1E40AF',
            boxShadow: '0 8px 24px rgba(30,64,175,0.1)',
            transform: 'translateY(-2px)',
          },
        }}
      >
        <VehicleImage brand={item.brand} model={item.model} />

        <CardContent sx={{ px: 2, pt: 2, pb: '12px !important' }}>
          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {item.brand}
          </Typography>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, mt: 0.25 }}>
            {item.model}
          </Typography>

          <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500, mb: 1.5 }}>
            {item.version}
          </Typography>

          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 0.5 }}>
            {item.quantity}
            <Typography component="span" variant="body2" sx={{ color: '#64748B', fontWeight: 400, ml: 0.75 }}>
              disponible{item.quantity > 1 ? 's' : ''}
            </Typography>
          </Typography>

          {item.colors && item.colors.length > 0 && (
            <ColorChips colors={item.colors} />
          )}

          <Button
            variant="outlined"
            size="small"
            fullWidth
            onClick={() => setDialogOpen(true)}
            sx={{ mt: 2, textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
          >
            Voir détails
          </Button>
        </CardContent>
      </Card>

      {dialogOpen && (
        <CatalogDetailsDialog
          item={item}
          allItems={allItems}
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </>
  );
}
