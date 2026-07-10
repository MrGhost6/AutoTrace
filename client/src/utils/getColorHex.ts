const COLOR_MAP: Record<string, string> = {
  'noir': '#1A1A1A',
  'black': '#1A1A1A',
  'blanc': '#FFFFFF',
  'white': '#FFFFFF',
  'gris': '#808080',
  'grey': '#808080',
  'gray': '#808080',
  'argent': '#C0C0C0',
  'silver': '#C0C0C0',
  'bleu': '#1565C0',
  'blue': '#1565C0',
  'rouge': '#D32F2F',
  'red': '#D32F2F',
  'vert': '#2E7D32',
  'green': '#2E7D32',
  'jaune': '#F9A825',
  'yellow': '#F9A825',
  'orange': '#E65100',
  'beige': '#D4C5A9',
  'marron': '#5D4037',
  'brown': '#5D4037',
  'violet': '#7B1FA2',
  'purple': '#7B1FA2',
  'rose': '#E91E63',
  'pink': '#E91E63',
  'gris metallise': '#8E8E8E',
  'gris métallisé': '#8E8E8E',
  'gris fonce': '#555555',
  'gris foncé': '#555555',
  'gris clair': '#B0B0B0',
  'bleu fonce': '#0D47A1',
  'bleu foncé': '#0D47A1',
  'bleu clair': '#42A5F5',
  'rouge fonce': '#B71C1C',
  'rouge foncé': '#B71C1C',
  'blanc perle': '#F5F5F0',
  'blanc nacré': '#F8F6E3',
};

export function getColorHex(color: string): string {
  const key = color.trim().toLowerCase();
  return COLOR_MAP[key] || '#CBD5E1';
}

export function getContrastText(hex: string): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#1E1E1E' : '#FFFFFF';
}
