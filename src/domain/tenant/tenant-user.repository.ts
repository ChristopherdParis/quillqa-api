import { TenantUser } from './tenant-user';

export interface TenantUserRepository {
  save(user: TenantUser): Promise<void>;
  findAllByTenant(tenantId: string): Promise<TenantUser[]>;
  existsByEmail(tenantId: string, email: string): Promise<boolean>;
}
