import { PurchaseOrder } from '../../../../domain/inventory/purchase-order';

export interface PurchaseOrderRepository {
  save(order: PurchaseOrder): Promise<void>;
  findById(tenantId: string, id: string): Promise<PurchaseOrder | null>;
}

