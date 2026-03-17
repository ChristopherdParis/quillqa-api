import { Warehouse } from '../../../../domain/inventory/warehouse';

export interface WarehouseRepository {
  save(warehouse: Warehouse): Promise<void>;
  findAllByTenant(tenantId: string): Promise<Warehouse[]>;
  findById(tenantId: string, id: string): Promise<Warehouse | null>;
  findByName(tenantId: string, name: string): Promise<Warehouse | null>;
  getDefaultForTenant(tenantId: string): Promise<Warehouse | null>;
}

