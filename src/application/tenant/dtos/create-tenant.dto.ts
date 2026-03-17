import { TenantPlan } from '../../../domain/tenant/tenant';

export interface CreateTenantInputDto {
  name: string;
  slug: string;
  ownerEmail: string;
  plan: TenantPlan;
}
