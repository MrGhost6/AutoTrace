import { View, Text, Image } from '@react-pdf/renderer';
import { StyleSheet } from '@react-pdf/renderer';
import { colors } from '../styles';
import { getColorHex } from '../../utils/getColorHex';
import type { PdfModelBlock } from '../../utils/pdf-data';
import type { PdfOptions } from '../../utils/pdf-data';

const blockStyles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.light,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: colors.white,
    marginBottom: 12,
  },
  imageContainer: {
    height: 140,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: colors.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain',
  },
  placeholder: {
    width: 40,
    height: 40,
    backgroundColor: colors.light,
    borderRadius: 4,
  },
  body: {
    padding: 16,
  },
  brand: {
    fontSize: 8,
    fontWeight: 700,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 2,
    textAlign: 'center',
  },
  model: {
    fontSize: 16,
    fontWeight: 800,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 9,
    color: colors.secondary,
    textAlign: 'center',
  },
  totalNumber: {
    fontSize: 22,
    fontWeight: 800,
    color: colors.primary,
    textAlign: 'center',
  },
  totalUnit: {
    fontSize: 9,
    color: colors.secondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  colorsSection: {
    marginTop: 8,
  },
  colorsTitle: {
    fontSize: 8,
    fontWeight: 700,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
    paddingHorizontal: 2,
  },
  colorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.light,
  },
  colorName: {
    fontSize: 9,
    color: colors.secondary,
  },
  colorQty: {
    fontSize: 9,
    fontWeight: 700,
    color: colors.primary,
  },
  versionsSection: {
    marginTop: 8,
  },
  versionsTitle: {
    fontSize: 8,
    fontWeight: 700,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  versionItem: {
    fontSize: 9,
    color: colors.secondary,
    marginBottom: 2,
    paddingLeft: 4,
  },
});

interface VehicleBlockProps {
  model: PdfModelBlock;
  options: PdfOptions;
}

export default function VehicleBlock({ model, options }: VehicleBlockProps) {
  return (
    <View style={blockStyles.card} wrap={false}>
      {options.showImages && (
        <View style={blockStyles.imageContainer}>
          <Image style={blockStyles.image} src={model.imageUrl} />
        </View>
      )}

      <View style={blockStyles.body}>
        <Text style={blockStyles.brand}>{model.brand}</Text>
        <Text style={blockStyles.model}>{model.model}</Text>

        <Text style={blockStyles.totalLabel}>Total Disponible</Text>
        <Text style={blockStyles.totalNumber}>{model.totalQuantity}</Text>
        <Text style={blockStyles.totalUnit}>
          Véhicule{model.totalQuantity > 1 ? 's' : ''}
        </Text>

        {options.showColors && model.colorCounts.length > 0 && (
          <View style={blockStyles.colorsSection}>
            <Text style={blockStyles.colorsTitle}>Couleurs disponibles</Text>
            {model.colorCounts.map((cc) => (
              <View key={cc.color} style={blockStyles.colorRow}>
                <View style={blockStyles.colorLeft}>
                  <View
                    style={[
                      blockStyles.colorDot,
                      { backgroundColor: getColorHex(cc.color) },
                    ]}
                  />
                  <Text style={blockStyles.colorName}>{cc.color}</Text>
                </View>
                <Text style={blockStyles.colorQty}>{cc.quantity}</Text>
              </View>
            ))}
          </View>
        )}

        {model.versions.length > 0 && (
          <View style={blockStyles.versionsSection}>
            <Text style={blockStyles.versionsTitle}>Versions disponibles</Text>
            {model.versions.map((v) => (
              <Text key={v} style={blockStyles.versionItem}>
                • {v}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
