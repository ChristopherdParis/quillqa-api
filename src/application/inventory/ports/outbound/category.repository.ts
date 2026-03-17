import { Category } from '../../../../domain/inventory/category';

export interface CategoryRepository {
  save(category: Category): Promise<void>;
  findAllByTenant(tenantId: string): Promise<Category[]>;
  findById(tenantId: string, id: string): Promise<Category | null>;
  findByName(tenantId: string, name: string): Promise<Category | null>;
}

