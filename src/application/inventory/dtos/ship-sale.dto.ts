export interface ShipSaleLineDto {
  productId: string;
  quantity: number;
  unitPrice?: number;
}

export interface ShipSaleDto {
  warehouseId?: string;
  customerId?: string | null;
  lines: ShipSaleLineDto[];
}
