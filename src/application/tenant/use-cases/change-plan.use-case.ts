import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TENANT_REPOSITORY } from '../tenant.tokens';
import { ChangePlanDto } from '../dtos/change-plan.dto';
import { TenantPlan } from '../../../domain/tenant/tenant';
import { TenantResponseDto } from '../dtos/tenant.dto';

@Injectable()
export class ChangePlanUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(tenantId: string, input: ChangePlanDto): Promise<TenantResponseDto> {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException(`No se encontró tenant con id: ${tenantId}`);
    }

    if (!tenant.isActive()) {
      throw new BadRequestException('No se puede cambiar el plan de un tenant suspendido');
    }

    if (!Object.values(TenantPlan).includes(input.plan)) {
      throw new BadRequestException('Plan inválido');
    }

    tenant.changePlan(input.plan);
    await this.tenantRepository.save(tenant);

    return tenant.toPayload();
  }
}

