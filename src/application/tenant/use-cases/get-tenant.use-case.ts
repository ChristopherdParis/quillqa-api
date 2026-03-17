import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { TenantResponseDto } from '../dtos/tenant.dto';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TENANT_REPOSITORY } from '../tenant.tokens';

@Injectable()
export class GetTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(tenantId: string): Promise<TenantResponseDto> {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException(`No se encontró tenant con id: ${tenantId}`);
    }
    return tenant.toPayload();
  }
}

