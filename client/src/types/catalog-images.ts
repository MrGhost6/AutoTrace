export interface CatalogImage {
  id: number;
  brand: string;
  model: string;
  version: string | null;
  image_path: string;
  created_at: string;
  updated_at: string;
}

export interface CatalogImageFormData {
  brand: string;
  model: string;
  version?: string;
  image: File;
}
