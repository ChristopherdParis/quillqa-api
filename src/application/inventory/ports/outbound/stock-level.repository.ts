import { StockLevel } from '../../../../domain/inventory/stock-level';

export interface StockLevelRepository {
  save(stockLevel: StockLevel): Promise<void>;
  findByTenant(tenantId: string): Promise<StockLevel[]>;
  findByProduct(tenantId: string, productId: string): Promise<StockLevel[]>;
  findByTenantProductWarehouse(
    tenantId: string,
    productId: string,
    warehouseId: string,
  ): Promise<StockLevel | null>;
}

