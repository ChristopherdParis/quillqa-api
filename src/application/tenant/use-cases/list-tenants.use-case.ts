import { Injectable, Inject } from '@nestjs/common';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TenantResponseDto } from '../dtos/tenant.dto';
import { TENANT_REPOSITORY } from '../tenant.tokens';

@Injectable()
export class ListTenantsUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(): Promise<TenantResponseDto[]> {
    const tenants = await this.tenantRepository.findAll();
    return tenants.map((tenant) => tenant.toPayload());
  }
}

