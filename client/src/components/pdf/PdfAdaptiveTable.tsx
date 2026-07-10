import { View, Text, Image } from '@react-pdf/renderer';
import { StyleSheet } from '@react-pdf/renderer';
import { colors, PDF_SCALE } from '../../pdf/styles';
import type { PdfModelBlock, PdfVersionRow } from '../../utils/pdf-data';
import type { PdfModelTableLayout } from '../../utils/pdf-layout';

const px = (v: number) => Math.round(v * PDF_SCALE);

const HEADER_V_PADDING = px(5);
const DATA_V_PADDING = px(5);
const CELL_H_PADDING = px(5);

const staticStyles = StyleSheet.create({
  wrapper: {
    marginBottom: px(4),
  },
  mainRow: {
    flexDirection: 'row',
    gap: px(10),
    marginBottom: px(8),
    minHeight: px(60),
  },
  imageCol: {
    width: px(80),
    height: px(60),
    backgroundColor: colors.faintGrey,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.lightGrey,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  placeholderText: {
    fontSize: px(28),
    fontWeight: 700,
    color: colors.lightGrey,
    textTransform: 'uppercase',
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: px(16),
  },
  modelBrand: {
    fontSize: px(9),
    fontWeight: 700,
    color: colors.midGrey,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    flexShrink: 1,
  },
  modelName: {
    fontSize: px(18),
    fontWeight: 800,
    color: colors.black,
    flexShrink: 1,
  },
  badge: {
    backgroundColor: '#22C55E',
    borderRadius: 4,
    paddingHorizontal: px(8),
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: px(8),
    fontWeight: 700,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  countNumber: {
    fontSize: px(24),
    fontWeight: 800,
    color: colors.black,
  },
  countUnit: {
    fontSize: px(9),
    color: colors.grey,
  },
  title: {
    fontSize: px(9),
    fontWeight: 700,
    color: colors.grey,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: px(8),
  },
  headerRow: {
    flexDirection: 'row',
  },
  dataRow: {
    flexDirection: 'row',
  },
  totalRowStyle: {
    flexDirection: 'row',
    backgroundColor: colors.headerBlue,
    borderTopWidth: 1.5,
    borderTopColor: '#1D4ED8',
  },
});

function getColorQty(version: PdfVersionRow, colorLabel: string): number {
  const found = version.colorCounts.find((c) => c.color === colorLabel);
  return found ? found.quantity : 0;
}

interface PdfAdaptiveTableProps {
  model: PdfModelBlock;
  layout: PdfModelTableLayout;
  showImages: boolean;
  showTitle?: boolean;
}

export default function PdfAdaptiveTable({
  model,
  layout,
  showImages,
  showTitle = true,
}: PdfAdaptiveTableProps) {
  const { columns, fontSize } = layout;

  return (
    <View style={staticStyles.wrapper} wrap={false}>
      <View style={staticStyles.mainRow}>
        <View style={staticStyles.imageCol}>
          {showImages ? (
            <Image style={staticStyles.image} src={model.imageUrl} />
          ) : (
            <Text style={staticStyles.placeholderText}>
              {model.model.charAt(0)}
            </Text>
          )}
        </View>

        <View style={staticStyles.infoCol}>
          <View style={staticStyles.infoRow}>
            <Text style={staticStyles.modelBrand}>{model.brand}</Text>
            <View style={staticStyles.badge}>
              <Text style={staticStyles.badgeText}>Disponible</Text>
            </View>
          </View>
          <View style={[staticStyles.infoRow, { marginTop: px(10) }]}>          
            <Text style={staticStyles.modelName}>{model.model}</Text>
            <View style={staticStyles.countRow}>
              <Text style={staticStyles.countNumber}>{model.totalQuantity}</Text>
              <Text style={staticStyles.countUnit}>
                véhicule{model.totalQuantity > 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <TableView columns={columns} versions={model.versions} fontSize={fontSize} />
    </View>
  );
}

interface TableViewProps {
  columns: PdfModelTableLayout['columns'];
  versions: PdfVersionRow[];
  fontSize: number;
}

function TableView({ columns, versions, fontSize }: TableViewProps) {
  const totalValues = columns.map((col) => {
    if (col.key === 'version') return 'Total';
    const colorLabel = col.label;
    return String(
      versions.reduce((s, v) => s + getColorQty(v, colorLabel), 0),
    );
  });

  return (
    <View>
      <HeaderRow columns={columns} fontSize={fontSize} />
      {versions.map((v) => (
        <DataRow
          key={v.version}
          version={v}
          columns={columns}
          fontSize={fontSize}
        />
      ))}
      <TotalRow
        columns={columns}
        values={totalValues}
        fontSize={fontSize}
      />
    </View>
  );
}

interface HeaderRowProps {
  columns: PdfModelTableLayout['columns'];
  fontSize: number;
}

function HeaderRow({ columns, fontSize }: HeaderRowProps) {
  const headerFontSize = Math.min(fontSize + 1, 10);
  return (
    <View style={staticStyles.headerRow}>
      {columns.map((col, i) => (
        <View
          key={col.key}
          style={{
            width: col.width,
            paddingHorizontal: CELL_H_PADDING,
            paddingVertical: HEADER_V_PADDING,
            backgroundColor: colors.headerBlue,
            justifyContent: 'center',
            borderWidth: 0.5,
            borderColor: '#1D4ED8',
            borderLeftWidth: i === 0 ? 0.5 : 0,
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
  );
}

interface DataRowProps {
  version: PdfVersionRow;
  columns: PdfModelTableLayout['columns'];
  fontSize: number;
}

function DataRow({ version, columns, fontSize }: DataRowProps) {
  return (
    <View style={staticStyles.dataRow}>
      {columns.map((col) => {
        const isVersion = col.key === 'version';

        let value: string;
        if (isVersion) {
          value = version.version;
        } else {
          value = version.colorCounts.length === 0 ? '–' : String(getColorQty(version, col.label));
        }

        return (
          <View
            key={col.key}
            style={{
              width: col.width,
              paddingHorizontal: CELL_H_PADDING,
              paddingVertical: DATA_V_PADDING,
              justifyContent: 'center',
              borderWidth: 0.5,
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
  );
}

interface TotalRowProps {
  columns: PdfModelTableLayout['columns'];
  values: string[];
  fontSize: number;
}

function TotalRow({ columns, values, fontSize }: TotalRowProps) {
  const totalFontSize = Math.min(fontSize + 1, 10);
  return (
    <View style={staticStyles.totalRowStyle}>
      {columns.map((col, i) => (
        <View
          key={col.key}
          style={{
            width: col.width,
            paddingHorizontal: CELL_H_PADDING,
            paddingVertical: HEADER_V_PADDING + 1,
            justifyContent: 'center',
            borderWidth: 0.5,
            borderColor: '#1D4ED8',
            borderTopWidth: 0,
            borderLeftWidth: i === 0 ? 0.5 : 0,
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
            {values[i]}
          </Text>
        </View>
      ))}
    </View>
  );
}