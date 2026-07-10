export interface ColorCount {
  name: string;
  quantity: number;
}

export interface Version {
  name: string;
  quantity: number;
  colors: ColorCount[];
}

export interface Model {
  name: string;
  imageUrl: string;
  totalQuantity: number;
  availableColors: string[];
  versions: Version[];
}

export interface Brand {
  name: string;
  totalModels: number;
  totalVehicles: number;
  models: Model[];
}

export interface Statistics {
  totalBrands: number;
  totalModels: number;
  totalVersions: number;
  totalVehicles: number;
}

export interface BrandSummary {
  brand: string;
  models: number;
  vehicles: number;
}

export interface CommercialCatalogue {
  generatedAt: string;
  statistics: Statistics;
  brandSummary: BrandSummary[];
  brands: Brand[];
}
