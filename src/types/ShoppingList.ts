import { MeasurementUnit } from '@/types/Ingredient';

export interface ShoppingListItem {
  id: string;
  name: string;
  quantity: number;
  unit: MeasurementUnit;
  isChecked: boolean;
  isManual: boolean;
  updatedAt: string;
}
