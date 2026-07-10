import { FileTypeConfig } from './types';

export const mvtFiatConfig: FileTypeConfig = {
  fileType: 'MVT_FIAT',
  sheets: [
    {
      matchSheet: (name) => name.trim() === 'Stock Reports',
      headerRow: 2,
      vinHeader: 'NUMERO_CHASSIS',
      movementFields: {
        source: 'STOCK_REPORT',
        emplacementField: 'WAREHOUSE',
        dateField: 'DATE_OPERATION',
        extraEmplacementFields: ['ZONE', 'COLONE', 'RANGE'],
      },
    },
    {
      matchSheet: (name) => name.trim() === 'Vehicle Exit Report',
      headerRow: 2,
      vinHeader: 'NUMERO_CHASSIS',
      movementFields: {
        source: 'VEHICLE_EXIT',
        emplacementField: 'DESTINATION',
        dateField: 'DATE_OPERATION',
      },
    },
  ],
};
