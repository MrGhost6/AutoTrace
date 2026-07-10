import { View, Text, Image } from '@react-pdf/renderer';
import { colors, PDF_SCALE } from '../styles';
import MiniTable from './MiniTable';
import type { PdfModelBlock } from '../../utils/pdf-data';

const px = (v: number) => Math.round(v * PDF_SCALE);

interface ModelCardProps {
  model: PdfModelBlock;
  cardInnerWidth: number;
}

export default function ModelCard({ model, cardInnerWidth }: ModelCardProps) {
  return (
    <View style={{ padding: px(6) }} wrap={false}>
      <Text
        style={{
          fontSize: px(9),
          fontWeight: 700,
          color: colors.black,
          textAlign: 'center',
          marginBottom: px(2),
        }}
      >
        {model.model}
      </Text>

      <Text
        style={{
          fontSize: px(6),
          color: colors.grey,
          textAlign: 'center',
          marginBottom: px(3),
        }}
      >
        {model.totalQuantity} véhicule{model.totalQuantity > 1 ? 's' : ''}
      </Text>

      {model.imageUrl && (
        <View
          style={{
            height: px(55),
            marginBottom: px(3),
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Image
            src={model.imageUrl}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </View>
      )}

      <MiniTable model={model} cardInnerWidth={cardInnerWidth} />
    </View>
  );
}
