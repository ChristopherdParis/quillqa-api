import { ProductPayload } from '../../../domain/inventory/product';

export interface CreateProductDto {
  sku: string;
  name: string;
  unit: string;
  categoryId?: string | null;
  description?: string;
  unitCost?: number;
  unitSale?: number;
  reorderPoint?: number;
  active?: boolean;
}

export type ProductResponseDto = ProductPayload;
