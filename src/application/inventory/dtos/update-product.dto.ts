export interface UpdateProductDto {
  sku?: string;
  name?: string;
  unit?: string;
  categoryId?: string | null;
  description?: string | null;
  unitCost?: number;
  unitSale?: number;
  reorderPoint?: number;
  active?: boolean;
}
