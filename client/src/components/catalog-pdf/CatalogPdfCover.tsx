import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Icon from '../ui/Icon';
import { COMPANY } from '../../constants/company';
import type { PdfCatalogData } from '../../utils/pdf-data';

interface CatalogPdfCoverProps {
  data: PdfCatalogData;
  showLogo: boolean;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function CatalogPdfCover({ data, showLogo }: CatalogPdfCoverProps) {
  const { cover, summary } = data;

  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 7,
        px: 4,
        border: '1px solid',
        borderColor: '#c6c6cd',
        borderRadius: 2,
        mb: 3,
        bgcolor: '#FAFAFA',
      }}
    >
      {showLogo && (
        <Box
          component="img"
          src={COMPANY.logo}
          alt="Logo"
          sx={{ height: 72, mb: 2.5 }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      )}

      <Typography variant="body2" sx={{ color: '#76777d' }}>
        Généré le {formatDate(data.generatedAt)}
      </Typography>

      <Divider sx={{ my: 4, maxWidth: 400, mx: 'auto' }} />

      <Stack
        direction="row"
        spacing={5}
        sx={{ justifyContent: 'center', flexWrap: 'wrap', gap: 3 }}
      >
        <Box>
          <Icon name="business" size={28} color="#64748B" />
          <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>{cover.totalBrands}</Typography>
          <Typography variant="body2" sx={{ color: '#515f74' }}>Marques</Typography>
        </Box>
        <Box>
          <Icon name="layers" size={28} color="#64748B" />
          <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>{cover.totalModels}</Typography>
          <Typography variant="body2" sx={{ color: '#515f74' }}>Modèles</Typography>
        </Box>
        <Box>
          <Icon name="inventory_2" size={28} color="#64748B" />
          <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>{cover.totalVersions}</Typography>
          <Typography variant="body2" sx={{ color: '#515f74' }}>Versions</Typography>
        </Box>
        <Box>
          <Icon name="archive" size={28} color="#64748B" />
          <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>{cover.totalQuantity}</Typography>
          <Typography variant="body2" sx={{ color: '#515f74' }}>Véhicules disponibles</Typography>
        </Box>
      </Stack>

      <Divider sx={{ my: 4, maxWidth: 400, mx: 'auto' }} />

      <Typography variant="body2" sx={{ fontWeight: 600, color: '#45464d', mb: 1.5 }}>
        Marques disponibles
      </Typography>

      <Stack direction="row" spacing={1} sx={{ justifyContent: 'center', flexWrap: 'wrap', gap: 1 }}>
        {summary.map((s) => (
          <Chip
            key={s.brand}
            label={s.brand}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 500, borderColor: '#c6c6cd', color: '#334155', fontSize: '0.8rem' }}
          />
        ))}
      </Stack>

      <Typography variant="caption" sx={{ display: 'block', color: '#76777d', mt: 5 }}>
        {COMPANY.footer}
      </Typography>
    </Box>
  );
}
