import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateTenantUserDto } from '../dtos/create-tenant-user.dto';
import { TenantUserResponseDto } from '../dtos/tenant-user.dto';
import { TENANT_REPOSITORY } from '../tenant.tokens';
import { TENANT_USER_REPOSITORY } from '../tenant-user.tokens';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { TenantUser, TenantUserRole } from '../../../domain/tenant/tenant-user';
import { TenantUserRepository } from '../../../domain/tenant/tenant-user.repository';

@Injectable()
export class CreateTenantUserUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
    @Inject(TENANT_USER_REPOSITORY)
    private readonly tenantUserRepository: TenantUserRepository,
  ) {}

  async execute(tenantId: string, input: CreateTenantUserDto): Promise<TenantUserResponseDto> {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException('Tenant no encontrado');
    }

    const fullName = input.fullName?.trim();
    const email = input.email?.trim().toLowerCase();
    const role = input.role ?? TenantUserRole.STAFF;

    if (!fullName) {
      throw new BadRequestException('El nombre del usuario es obligatorio');
    }
    if (!email || !email.includes('@')) {
      throw new BadRequestException('El correo del usuario debe ser valido');
    }
    if (!Object.values(TenantUserRole).includes(role)) {
      throw new BadRequestException('El rol del usuario no es valido');
    }
    if (await this.tenantUserRepository.existsByEmail(tenantId, email)) {
      throw new ConflictException('Ya existe un usuario con ese correo para este negocio');
    }

    const tenantUser = TenantUser.create({
      id: randomUUID(),
      tenantId,
      fullName,
      email,
      role,
    });

    await this.tenantUserRepository.save(tenantUser);
    return tenantUser.toPayload();
  }
}
