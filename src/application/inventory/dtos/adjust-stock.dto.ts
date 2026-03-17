export interface AdjustStockDto {
  productId: string;
  warehouseId?: string;
  delta: number;
  reason?: string;
}

