export const MEASUREMENT_UNITS = ['pcs', 'g', 'kg', 'ml', 'l', 'tbsp', 'tsp', 'cup'] as const;

export type MeasurementUnit = (typeof MEASUREMENT_UNITS)[number];

export interface PantryItem {
  id: string;
  name: string;
  quantity: number;
  unit: MeasurementUnit;
  imageUrl?: string;
  updatedAt: string;
}
