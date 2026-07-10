import { Page, View, Text, Image } from '@react-pdf/renderer';
import { StyleSheet } from '@react-pdf/renderer';
import { colors, PAGE_MARGIN, PDF_SCALE } from '../styles';
import type { PdfCatalogData } from '../../utils/pdf-data';

const px = (v: number) => Math.round(v * PDF_SCALE);

const coverStyles = StyleSheet.create({
  page: {
    padding: PAGE_MARGIN,
    fontFamily: 'Helvetica',
    backgroundColor: colors.white,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: px(90),
    marginBottom: px(24),
  },
  title: {
    fontSize: px(48),
    fontWeight: 'bold',
    letterSpacing: 5,
    textTransform: 'uppercase',
    color: colors.dark,
    marginBottom: px(14),
  },
  date: {
    fontSize: px(9),
    color: colors.midGrey,
  },
  footerText: {
    position: 'absolute',
    bottom: px(30),
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: px(7),
    color: colors.midGrey,
  },
});

interface CoverPageProps {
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

export default function CoverPage({ data, showLogo }: CoverPageProps) {
  return (
    <Page size="A4" style={coverStyles.page}>
      <View style={coverStyles.inner}>
        {showLogo && <Image style={coverStyles.logo} src="/logo.png" />}

        <Text style={coverStyles.title}>STOCK  FJA</Text>

        <Text style={coverStyles.date}>Généré le {formatDate(data.generatedAt)}</Text>
      </View>

      <Text style={coverStyles.footerText}>
        Generated automatically by AutoTrace
      </Text>
    </Page>
  );
}
