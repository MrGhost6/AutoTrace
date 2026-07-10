export interface FieldMapping {
  header?: string;
  headers?: string[];
}

export interface MovementFields {
  source: string;
  emplacementField: string;
  dateField?: string;
  extraEmplacementFields?: string[];
}

export interface SheetConfig {
  matchSheet: (name: string) => boolean;
  headerRow: number;
  vinHeader: string;
  vehicleFields?: Record<string, FieldMapping>;
  movementStartAfter?: string;
  movementFields?: MovementFields;
}

export interface FileTypeConfig {
  fileType: 'ACHAT' | 'MVT_FIAT' | 'STOCK';
  sheets: SheetConfig[];
}
