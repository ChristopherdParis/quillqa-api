import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TENANT_REPOSITORY } from '../tenant.tokens';

@Injectable()
export class ReopenTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(tenantId: string) {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException('Tenant no encontrado');
    }
    tenant.activate();
    await this.tenantRepository.save(tenant);
    return tenant.toPayload();
  }
}

