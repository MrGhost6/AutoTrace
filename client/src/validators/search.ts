import { z } from 'zod';

export const vinSchema = z
  .string()
  .min(17, 'Le VIN doit contenir exactement 17 caractères')
  .max(17, 'Le VIN doit contenir exactement 17 caractères')
  .regex(/^[A-HJ-NPR-Z0-9]+$/i, 'Le VIN contient des caractères invalides');

export const chassisSchema = z
  .string()
  .min(1, 'Le numéro de châssis doit contenir au moins 1 caractère')
  .max(8, 'Le numéro de châssis doit contenir au maximum 8 caractères')
  .regex(/^[A-Z0-9]+$/, 'Le numéro de châssis ne peut contenir que des lettres et des chiffres');

export function validateSearch(term: string, type: 'vin' | 'chassis') {
  const normalized = term.toUpperCase();
  if (type === 'vin') {
    return vinSchema.safeParse(normalized);
  }
  return chassisSchema.safeParse(normalized);
}
