import { TenantStatus, TenantPlan } from '../../../domain/tenant/tenant';

export interface TenantResponseDto {
  id: string;
  name: string;
  slug: string;
  ownerEmail: string;
  plan: TenantPlan;
  status: TenantStatus;
  createdAt: string;
  updatedAt: string;
}
