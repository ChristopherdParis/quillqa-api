import { Tenant } from './tenant';

export interface TenantRepository {
  save(tenant: Tenant): Promise<void>;
  findById(id: string): Promise<Tenant | null>;
  findBySlug(slug: string): Promise<Tenant | null>;
  findAll(): Promise<Tenant[]>;
  existsByName(name: string): Promise<boolean>;
  existsBySlug(slug: string): Promise<boolean>;
  deleteById(id: string): Promise<void>;
}
