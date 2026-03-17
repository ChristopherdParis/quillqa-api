import { StockMovement } from '../../../../domain/inventory/stock-movement';

export interface StockMovementQuery {
  productId?: string;
  warehouseId?: string;
  referenceType?: string;
  referenceId?: string;
  from?: Date;
  to?: Date;
  limit?: number;
  offset?: number;
}

export interface StockMovementRepository {
  save(movement: StockMovement): Promise<void>;
  findByTenant(tenantId: string, query?: StockMovementQuery): Promise<StockMovement[]>;
}
