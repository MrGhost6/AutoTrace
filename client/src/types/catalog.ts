export interface CatalogItem {
  id: number;
  brand: string;
  model: string;
  version: string;
  quantity: number;
  updated_at: string;
}

export interface CatalogFilterValues {
  brands: string[];
  models: string[];
  versions: string[];
}

export interface CatalogParams {
  page?: number;
  limit?: number;
  search?: string;
  brand?: string;
  model?: string;
  version?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}
