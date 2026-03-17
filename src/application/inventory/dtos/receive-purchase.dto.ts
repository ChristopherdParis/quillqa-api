export interface ReceivePurchaseLineDto {
  productId: string;
  quantity: number;
  unitCost: number;
}

export interface ReceivePurchaseDto {
  warehouseId?: string;
  supplierId?: string | null;
  lines: ReceivePurchaseLineDto[];
}

