import { Product } from '../../../../domain/inventory/product';

export interface ProductRepository {
  save(product: Product): Promise<void>;
  findAllByTenant(tenantId: string): Promise<Product[]>;
  findById(tenantId: string, id: string): Promise<Product | null>;
  findBySku(tenantId: string, sku: string): Promise<Product | null>;
  deleteById(tenantId: string, id: string): Promise<void>;
}
