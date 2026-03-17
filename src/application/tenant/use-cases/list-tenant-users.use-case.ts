import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TENANT_REPOSITORY } from '../tenant.tokens';
import { TENANT_USER_REPOSITORY } from '../tenant-user.tokens';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TenantUserRepository } from '../../../domain/tenant/tenant-user.repository';
import { TenantUserResponseDto } from '../dtos/tenant-user.dto';

@Injectable()
export class ListTenantUsersUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
    @Inject(TENANT_USER_REPOSITORY)
    private readonly tenantUserRepository: TenantUserRepository,
  ) {}

  async execute(tenantId: string): Promise<TenantUserResponseDto[]> {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException('Tenant no encontrado');
    }

    const users = await this.tenantUserRepository.findAllByTenant(tenantId);
    return users.map((user) => user.toPayload());
  }
}
