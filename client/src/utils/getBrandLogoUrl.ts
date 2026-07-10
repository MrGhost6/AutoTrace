const brandLogoMap: Record<string, string> = {
  fiat: 'fiat logo.jpg',
  fiatprofessional: 'Fiat_professional_logo.png',
  alfaromeo: 'Logo_Alfa_Romeo_logo.png',
  jeep: 'jeep logo.jpg',
  abarth: 'abarth-logo.png',
};

export function getBrandLogoUrl(brand: string): string | null {
  const normalized = brand.toLowerCase().replace(/[^a-z0-9]/g, '');
  const filename = brandLogoMap[normalized];
  return filename ? `/marque/${encodeURIComponent(filename)}` : null;
}