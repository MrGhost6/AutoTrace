export class CommercialColorDto {
  color: string;
  quantity: number;
}

export class CommercialVersionDto {
  version: string;
  quantity: number;
}

export class CommercialModelDto {
  brand: string;
  model: string;
  imageUrl?: string;
  totalQuantity: number;
  colors: CommercialColorDto[];
  versions: CommercialVersionDto[];
}

export class CommercialBrandDto {
  name: string;
  models: CommercialModelDto[];
}

export class CommercialCatalogDto {
  generatedAt: Date;
  statistics: {
    brands: number;
    models: number;
    versions: number;
    vehicles: number;
  };
  brands: CommercialBrandDto[];
}
