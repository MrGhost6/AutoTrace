import { View, Text, Image } from '@react-pdf/renderer';
import { colors, PDF_SCALE, CONTENT_WIDTH } from '../styles';
import ModelCard from './ModelCard';
import { getBrandLogoUrl } from '../../utils/getBrandLogoUrl';
import type { PdfModelBlock } from '../../utils/pdf-data';

const px = (v: number) => Math.round(v * PDF_SCALE);

const CONTAINER_PADDING = px(8);
const COL_GAP = px(10);
const INNER_WIDTH = CONTENT_WIDTH - 2 * CONTAINER_PADDING;
const COL_WIDTH = (INNER_WIDTH - COL_GAP) / 2;
const CARD_PADDING = px(6);
const CARD_INNER_WIDTH = Math.floor(COL_WIDTH - 2 * CARD_PADDING);
const ROW_GAP = px(8);

interface BrandContainerProps {
  name: string;
  models: PdfModelBlock[];
}

export default function BrandContainer({ name, models }: BrandContainerProps) {
  const logoUrl = getBrandLogoUrl(name);
  const isJeep = name.toLowerCase() === 'jeep';
  const totalQuantity = models.reduce((s, m) => s + m.totalQuantity, 0);

  const rows: PdfModelBlock[][] = [];
  for (let i = 0; i < models.length; i += 2) {
    rows.push(models.slice(i, i + 2));
  }

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: 4,
        backgroundColor: colors.white,
        padding: CONTAINER_PADDING,
        marginBottom: px(10),
      }}
    >
      <View style={{ alignItems: 'center', marginBottom: px(6) }}>
        {logoUrl && (
          <Image
            src={logoUrl}
            style={{
              width: px(60),
              height: px(24),
              objectFit: 'contain',
              marginBottom: px(3),
            }}
          />
        )}
        {!isJeep && (
          <Text
            style={{
              fontSize: px(13),
              fontWeight: 700,
              color: colors.black,
              textAlign: 'center',
              textTransform: 'uppercase',
              letterSpacing: 2,
              marginBottom: px(2),
            }}
          >
            {name}
          </Text>
        )}
        <Text
          style={{
            fontSize: px(7),
            color: colors.midGrey,
            textAlign: 'center',
          }}
        >
          {totalQuantity} véhicule{totalQuantity > 1 ? 's' : ''} disponibles
        </Text>
      </View>

      <View
        style={{
          borderBottomWidth: 0.5,
          borderBottomColor: colors.lightGrey,
          marginBottom: px(6),
          width: '60%',
          alignSelf: 'center',
        }}
      />

      {rows.map((row, ri) => (
        <View
          key={ri}
          style={{
            flexDirection: 'row',
            gap: COL_GAP,
            marginBottom: ri < rows.length - 1 ? ROW_GAP : 0,
          }}
          wrap={false}
        >
          {row.map((model) => (
            <View key={model.model} style={{ width: COL_WIDTH }}>
              <ModelCard model={model} cardInnerWidth={CARD_INNER_WIDTH} />
            </View>
          ))}
          {Array.from({ length: 2 - row.length }).map((_, j) => (
            <View key={`e-${j}`} style={{ width: COL_WIDTH }} />
          ))}
        </View>
      ))}
    </View>
  );
}
