import { Supplier } from '../../../../domain/inventory/supplier';

export interface SupplierRepository {
  save(supplier: Supplier): Promise<void>;
  findAllByTenant(tenantId: string): Promise<Supplier[]>;
  findById(tenantId: string, id: string): Promise<Supplier | null>;
}

