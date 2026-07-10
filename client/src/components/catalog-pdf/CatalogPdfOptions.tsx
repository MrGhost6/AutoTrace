import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Icon from '../ui/Icon';
import type { PdfOptions } from '../../utils/pdf-data';

interface CatalogPdfOptionsProps {
  brands: string[];
  options: PdfOptions;
  onChange: (options: PdfOptions) => void;
}

export default function CatalogPdfOptions({ brands, options, onChange }: CatalogPdfOptionsProps) {
  const toggle = (key: keyof PdfOptions) => {
    if (key === 'selectedBrands') return;
    onChange({ ...options, [key]: !options[key] });
  };

  const toggleBrand = (brand: string) => {
    const next = options.selectedBrands.includes(brand)
      ? options.selectedBrands.filter((b) => b !== brand)
      : [...options.selectedBrands, brand];
    onChange({ ...options, selectedBrands: next });
  };

  const selectAll = () => onChange({ ...options, selectedBrands: [...brands] });
  const deselectAll = () => onChange({ ...options, selectedBrands: [] });

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: '#c6c6cd', borderRadius: 2, mb: 3 }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1b1b1d', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Icon name="visibility" size={18} /> Affichage
            </Typography>
            <FormGroup row>
              <FormControlLabel
                control={<Checkbox checked={options.showImages} onChange={() => toggle('showImages')} size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Icon name="image" size={14} /> Images
                  </Box>
                }
              />
              <FormControlLabel
                control={<Checkbox checked={options.showColors} onChange={() => toggle('showColors')} size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Icon name="palette" size={14} /> Couleurs
                  </Box>
                }
              />
              <FormControlLabel
                control={<Checkbox checked={options.showLogo} onChange={() => toggle('showLogo')} size="small" />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Icon name="file_present" size={14} /> Logo
                  </Box>
                }
              />
            </FormGroup>
          </Box>

          <Divider />

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1b1b1d', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Icon name="visibility_off" size={18} /> Marques
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" variant="text" onClick={selectAll} sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', minWidth: 0 }}>
                  Tout sélectionner
                </Button>
                <Button size="small" variant="text" onClick={deselectAll} sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', minWidth: 0, color: '#76777d' }}>
                  Tout désélectionner
                </Button>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {brands.map((brand) => (
                <FormControlLabel
                  key={brand}
                  control={
                    <Checkbox
                      checked={options.selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      size="small"
                    />
                  }
                  label={brand}
                  sx={{ '& .MuiTypography-root': { fontSize: '0.875rem', fontWeight: 500 } }}
                />
              ))}
            </Box>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
