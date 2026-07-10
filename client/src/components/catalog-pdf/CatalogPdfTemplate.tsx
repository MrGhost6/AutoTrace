import { useMemo, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { preparePdfData } from '../../utils/pdf-data';
import { COMPANY } from '../../constants/company';
import CatalogPdfCover from './CatalogPdfCover';
import CatalogPdfSummary from './CatalogPdfSummary';
import CatalogPdfBrandSection from './CatalogPdfBrandSection';
import type { CatalogItem } from '../../types/catalog';
import type { PdfOptions, PdfCatalogData } from '../../utils/pdf-data';

interface CatalogPdfTemplateProps {
  items: CatalogItem[];
  options: PdfOptions;
  catalogueData?: PdfCatalogData;
}

export default function CatalogPdfTemplate({ items, options, catalogueData }: CatalogPdfTemplateProps) {
  const data = useMemo(() => {
    if (catalogueData) return catalogueData;
    return preparePdfData(items, options);
  }, [items, options, catalogueData]);

  const handleBrandClick = useCallback((brand: string) => {
    const id = `brand-${brand.replace(/\s+/g, '-')}`;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <CatalogPdfCover data={data} showLogo={options.showLogo} />

      <CatalogPdfSummary summary={data.summary} onBrandClick={handleBrandClick} />

      {data.brands.map((section) => (
        <CatalogPdfBrandSection key={section.name} section={section} options={options} />
      ))}

      <Divider sx={{ mb: 2, borderColor: '#E2E8F0' }} />

      <Box sx={{ textAlign: 'center', py: 2 }}>
        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
          {COMPANY.name}
        </Typography>
      </Box>
    </Box>
  );
}
