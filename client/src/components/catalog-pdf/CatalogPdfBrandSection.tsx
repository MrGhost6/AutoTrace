import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import CatalogPdfVehicleEntry from './CatalogPdfVehicleEntry';
import type { PdfBrandSection } from '../../utils/pdf-data';
import type { PdfOptions } from '../../utils/pdf-data';

interface CatalogPdfBrandSectionProps {
  section: PdfBrandSection;
  options: PdfOptions;
}

export default function CatalogPdfBrandSection({ section, options }: CatalogPdfBrandSectionProps) {
  return (
    <Box
      id={`brand-${section.name.replace(/\s+/g, '-')}`}
      sx={{ mb: 6, pt: 1, breakBefore: 'page', pageBreakBefore: 'always' }}
    >
      <Typography
        variant="h4"
        sx={{
          fontWeight: 800,
          color: '#0F172A',
          textAlign: 'center',
          letterSpacing: 3,
          textTransform: 'uppercase',
          mb: 0.5,
        }}
      >
        {section.name}
      </Typography>

      <Typography
        variant="body2"
        sx={{
          textAlign: 'center',
          color: '#64748B',
          fontWeight: 500,
          mb: 1,
        }}
      >
        {section.totalQuantity} véhicule{section.totalQuantity > 1 ? 's' : ''} disponible{section.totalQuantity > 1 ? 's' : ''}
        {' — '}
        {section.totalModels} modèle{section.totalModels > 1 ? 's' : ''}
      </Typography>

      <Divider sx={{ mb: 3, borderColor: '#CBD5E1', borderWidth: 1.5 }} />

      <Grid container spacing={3}>
        {section.models.map((model, idx) => (
          <Grid key={`${model.brand}-${model.model}-${idx}`} item xs={12} sm={6} lg={4}>
            <CatalogPdfVehicleEntry model={model} options={options} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
