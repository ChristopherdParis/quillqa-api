import { SalesOrder } from '../../../../domain/inventory/sales-order';

export interface SalesOrderLineRecord {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface SalesOrderRecord {
  id: string;
  tenantId: string;
  customerId: string | null;
  warehouseId: string;
  status: string;
  createdAt: string;
  lines: SalesOrderLineRecord[];
}

export interface SalesOrderRepository {
  save(order: SalesOrder): Promise<void>;
  findById(tenantId: string, id: string): Promise<SalesOrder | null>;
  findByTenant(
    tenantId: string,
    options?: {
      status?: string;
      from?: Date;
      to?: Date;
      limit?: number;
      offset?: number;
    },
  ): Promise<SalesOrderRecord[]>;
  findByIdWithLines(tenantId: string, id: string): Promise<SalesOrderRecord | null>;
}
