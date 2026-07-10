import { View, Text } from '@react-pdf/renderer';
import { colors, PDF_SCALE } from '../styles';
import type { PdfModelBlock } from '../../utils/pdf-data';

const px = (v: number) => Math.round(v * PDF_SCALE);

interface MiniTableProps {
  model: PdfModelBlock;
  cardInnerWidth: number;
}

export default function MiniTable({ model, cardInnerWidth }: MiniTableProps) {
  const colorQty = new Map<string, number>();
  for (const cc of model.colorCounts) {
    colorQty.set(cc.color, (colorQty.get(cc.color) || 0) + cc.quantity);
  }
  const uniqueColors = [...colorQty.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([color]) => color);

  const numColors = uniqueColors.length;
  const WEIGHT_VERSION = 2;
  const WEIGHT_COLOR = 1;
  const totalWeight = WEIGHT_VERSION + numColors * WEIGHT_COLOR;
  const versionWidth = cardInnerWidth * WEIGHT_VERSION / totalWeight;
  const colorWidth = numColors > 0 ? cardInnerWidth * WEIGHT_COLOR / totalWeight : 0;

  const columns = [
    { key: 'version', label: 'Version', width: versionWidth },
    ...uniqueColors.map((color) => ({
      key: `color_${color}`,
      label: color,
      width: colorWidth,
    })),
  ];

  const fontSize = px(6);
  const headerFontSize = px(6);
  const totalFontSize = px(6);
  const chp = px(3);
  const cvp = px(2);

  const totalValues = columns.map((col) => {
    if (col.key === 'version') return 'Total';
    const colorLabel = col.label;
    return String(model.versions.reduce((s, v) => {
      const found = v.colorCounts.find((c) => c.color === colorLabel);
      return s + (found ? found.quantity : 0);
    }, 0));
  });

  return (
    <View style={{ marginTop: px(4) }}>
      <View style={{ flexDirection: 'row' }}>
        {columns.map((col, i) => (
          <View
            key={col.key}
            style={{
              width: col.width,
              paddingHorizontal: chp,
              paddingVertical: cvp,
              backgroundColor: colors.headerBlue,
              justifyContent: 'center',
              borderWidth: 0.3,
              borderColor: '#1D4ED8',
              borderLeftWidth: i === 0 ? 0.3 : 0,
            }}
          >
            <Text
              style={{
                fontSize: headerFontSize,
                fontWeight: 700,
                color: colors.white,
                textAlign: 'center',
              }}
            >
              {col.label}
            </Text>
          </View>
        ))}
      </View>

      {model.versions.map((v) => (
        <View key={v.version} style={{ flexDirection: 'row' }}>
          {columns.map((col) => {
            const isVersion = col.key === 'version';
            let value: string;
            if (isVersion) {
              value = v.version;
            } else {
              value = v.colorCounts.length === 0
                ? '–'
                : String(v.colorCounts.find((c) => c.color === col.label)?.quantity ?? 0);
            }
            return (
              <View
                key={col.key}
                style={{
                  width: col.width,
                  paddingHorizontal: chp,
                  paddingVertical: cvp,
                  justifyContent: 'center',
                  borderWidth: 0.3,
                  borderColor: '#E5E7EB',
                  borderTopWidth: 0,
                }}
              >
                <Text
                  style={{
                    fontSize,
                    fontWeight: 400,
                    color: colors.dark,
                    textAlign: isVersion ? 'left' : 'center',
                  }}
                >
                  {value}
                </Text>
              </View>
            );
          })}
        </View>
      ))}

      <View
        style={{
          flexDirection: 'row',
          backgroundColor: colors.headerBlue,
          borderTopWidth: 0.5,
          borderTopColor: '#1D4ED8',
        }}
      >
        {columns.map((col, i) => (
          <View
            key={col.key}
            style={{
              width: col.width,
              paddingHorizontal: chp,
              paddingVertical: cvp,
              justifyContent: 'center',
              borderWidth: 0.3,
              borderColor: '#1D4ED8',
              borderTopWidth: 0,
              borderLeftWidth: i === 0 ? 0.3 : 0,
            }}
          >
            <Text
              style={{
                fontSize: totalFontSize,
                fontWeight: 700,
                color: colors.white,
                textAlign: 'center',
              }}
            >
              {totalValues[i]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
