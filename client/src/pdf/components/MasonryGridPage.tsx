import { Page, View, Text } from '@react-pdf/renderer';
import { sharedStyles } from '../styles';
import BrandContainer from './BrandContainer';
import type { PdfBrandSection } from '../../utils/pdf-data';

const BRAND_ORDER: Record<string, number> = {
  ABARTH: 1,
  'ALFA ROMEO': 2,
  JEEP: 3,
  FIAT: 4,
  'FIAT PROFESSIONAL': 5,
};

interface MasonryGridPageProps {
  brands: PdfBrandSection[];
}

export default function MasonryGridPage({ brands }: MasonryGridPageProps) {
  const brandPriority = (name: string): number =>
    BRAND_ORDER[name.toUpperCase()] ?? 99;

  const sortedBrands = brands
    .slice()
    .sort((a, b) => {
      const pa = brandPriority(a.name);
      const pb = brandPriority(b.name);
      if (pa !== pb) return pa - pb;
      return a.name.localeCompare(b.name);
    })
    .map((brand) => ({
      ...brand,
      models: brand.models.slice().sort((a, b) => a.model.localeCompare(b.model)),
    }));

  return (
    <>
      {sortedBrands.map((brand, index) => (
        <Page key={brand.name} size="A4" style={sharedStyles.page}>
          <View style={sharedStyles.content}>
            <BrandContainer
              name={brand.name}
              models={brand.models}
            />
          </View>

          <View style={sharedStyles.footer} fixed>
            <Text style={sharedStyles.footerText}>AUTO TRACE — Catalogue Commercial</Text>
            <Text style={sharedStyles.footerText}>Marque {index + 1} / {sortedBrands.length} — {brand.name}</Text>
            <Text style={sharedStyles.footerText}>{new Date().toLocaleDateString('fr-FR')}</Text>
          </View>
        </Page>
      ))}
    </>
  );
}
