import { Document } from '@react-pdf/renderer';
import CoverPage from './components/CoverPage';
import MasonryGridPage from './components/MasonryGridPage';
import type { PdfCatalogData } from '../utils/pdf-data';
import type { PdfOptions } from '../utils/pdf-data';
import type { PdfCatalogLayout } from '../utils/pdf-layout';

interface CommercialCatalogueDocumentProps {
  data: PdfCatalogData;
  options: PdfOptions;
  layout: PdfCatalogLayout;
}

export default function CommercialCatalogueDocument({
  data,
  options,
  layout,
}: CommercialCatalogueDocumentProps) {
  return (
    <Document
      title="Catalogue Commercial AutoTrace"
      author="AUTO TRACE"
      subject="Catalogue Commercial"
      language="fr"
    >
      <CoverPage data={data} showLogo={options.showLogo} />
      <MasonryGridPage brands={data.brands} />
    </Document>
  );
}
