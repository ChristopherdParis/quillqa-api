import { Module } from '@nestjs/common';
import { TenantController } from './controllers/tenant.controller';
import { CreateTenantUseCase } from '../../application/tenant/use-cases/create-tenant.use-case';
import { GetTenantUseCase } from '../../application/tenant/use-cases/get-tenant.use-case';
import { GetTenantBySlugUseCase } from '../../application/tenant/use-cases/get-tenant-by-slug.use-case';
import { ListTenantsUseCase } from '../../application/tenant/use-cases/list-tenants.use-case';
import { ChangePlanUseCase } from '../../application/tenant/use-cases/change-plan.use-case';
import { CloseTenantUseCase } from '../../application/tenant/use-cases/close-tenant.use-case';
import { ReopenTenantUseCase } from '../../application/tenant/use-cases/reopen-tenant.use-case';
import { TENANT_REPOSITORY } from '../../application/tenant/tenant.tokens';
import { TENANT_USER_REPOSITORY } from '../../application/tenant/tenant-user.tokens';
import { PrismaTenantRepository } from './repositories/prisma-tenant.repository';
import { PrismaTenantUserRepository } from './repositories/prisma-tenant-user.repository';
import { ListTenantUsersUseCase } from '../../application/tenant/use-cases/list-tenant-users.use-case';
import { CreateTenantUserUseCase } from '../../application/tenant/use-cases/create-tenant-user.use-case';

@Module({
  controllers: [TenantController],
  providers: [
    CreateTenantUseCase,
    GetTenantUseCase,
    GetTenantBySlugUseCase,
    ListTenantsUseCase,
    ChangePlanUseCase,
    CloseTenantUseCase,
    ReopenTenantUseCase,
    ListTenantUsersUseCase,
    CreateTenantUserUseCase,
    {
      provide: TENANT_REPOSITORY,
      useClass: PrismaTenantRepository,
    },
    {
      provide: TENANT_USER_REPOSITORY,
      useClass: PrismaTenantUserRepository,
    },
  ],
})
export class TenantModule {}
