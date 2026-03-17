import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Tenant, TenantPlan } from '../../../domain/tenant/tenant';
import { PrismaService } from '../../../infrastructure/database/prisma.service';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { CreateTenantInputDto } from '../dtos/create-tenant.dto';
import { TenantResponseDto } from '../dtos/tenant.dto';
import { TENANT_REPOSITORY } from '../tenant.tokens';

@Injectable()
export class CreateTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
    private readonly prismaService: PrismaService,
  ) {}

  async execute(input: CreateTenantInputDto): Promise<TenantResponseDto> {
    const name = input.name?.trim();
    const slug = input.slug?.trim().toLowerCase();
    const ownerEmail = input.ownerEmail?.trim().toLowerCase();

    if (!name) {
      throw new BadRequestException('El nombre del tenant es obligatorio');
    }
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new BadRequestException('El slug debe usar solo letras minusculas, numeros y guiones');
    }

    if (!ownerEmail || !ownerEmail.includes('@')) {
      throw new BadRequestException('El correo del owner debe ser válido');
    }

    if (Object.values(TenantPlan).includes(input.plan) === false) {
      throw new BadRequestException('El plan recibido no es válido');
    }

    if (await this.tenantRepository.existsByName(name)) {
      throw new ConflictException('Ya existe un tenant con ese nombre');
    }
    if (await this.tenantRepository.existsBySlug(slug)) {
      throw new ConflictException('Ya existe un tenant con ese slug');
    }

    const tenant = Tenant.create({
      id: randomUUID(),
      name,
      slug,
      ownerEmail,
      plan: input.plan,
    });

    await this.tenantRepository.save(tenant);
    await this.prismaService.warehouse.create({
      data: {
        id: randomUUID(),
        tenantId: tenant.getId(),
        name: 'Bodega Principal',
        isDefault: true,
        isActive: true,
      },
    });

    return tenant.toPayload();
  }
}
