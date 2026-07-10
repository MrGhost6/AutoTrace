export function getVehicleImageUrl(brand: string, model: string, _version?: string): string {
  return `/api/v1/catalog-images/by-model?brand=${encodeURIComponent(brand)}&model=${encodeURIComponent(model)}`;
}
