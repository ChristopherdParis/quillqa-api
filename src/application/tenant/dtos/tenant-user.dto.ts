import { TenantUserRole } from '../../../domain/tenant/tenant-user';

export interface TenantUserResponseDto {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  role: TenantUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
