import { TenantUserRole } from '../../../domain/tenant/tenant-user';

export interface CreateTenantUserDto {
  fullName: string;
  email: string;
  role?: TenantUserRole;
}
