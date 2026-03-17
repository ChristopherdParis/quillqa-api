import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TENANT_REPOSITORY } from '../tenant.tokens';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TenantResponseDto } from '../dtos/tenant.dto';

@Injectable()
export class GetTenantBySlugUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(slug: string): Promise<TenantResponseDto> {
    const tenant = await this.tenantRepository.findBySlug(slug);
    if (!tenant) {
      throw new NotFoundException('Tenant no encontrado');
    }

    return tenant.toPayload();
  }
}
