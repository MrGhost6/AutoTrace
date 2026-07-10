import { Page, View, Text } from '@react-pdf/renderer';
import { sharedStyles } from '../styles';
import PdfAdaptiveTable from '../../components/pdf/PdfAdaptiveTable';
import type { PdfModelBlock } from '../../utils/pdf-data';
import type { PdfModelTableLayout } from '../../utils/pdf-layout';

interface ModelStandalonePageProps {
  model: PdfModelBlock;
  layout: PdfModelTableLayout;
  showImages: boolean;
  showBrandTitle?: boolean;
}

export default function ModelStandalonePage({
  model,
  layout,
  showImages,
  showBrandTitle = false,
}: ModelStandalonePageProps) {
  const { page } = layout;
  const isLandscape = page.orientation === 'landscape';

  return (
    <Page
      size="A4"
      orientation={isLandscape ? 'landscape' : 'portrait'}
      style={sharedStyles.page}
      wrap
    >
      <View style={sharedStyles.content}>
        {showBrandTitle && (
          <View style={{ marginTop: 8, marginBottom: 28, alignItems: 'center' }}>
            <Text style={sharedStyles.brandTitle}>{model.brand}</Text>
            <View style={sharedStyles.brandLine} />
          </View>
        )}

        <PdfAdaptiveTable
          model={model}
          layout={layout}
          showImages={showImages}
          showTitle={!showBrandTitle}
        />
      </View>

      {({ pageNumber, totalPages }) => (
        <View style={sharedStyles.footer} fixed>
          <Text style={sharedStyles.footerText}>AUTO TRACE — Catalogue Commercial</Text>
          <Text style={sharedStyles.footerText}>Page {pageNumber} / {totalPages}</Text>
          <Text style={sharedStyles.footerText}>{new Date().toLocaleDateString('fr-FR')}</Text>
        </View>
      )}
    </Page>
  );
}
