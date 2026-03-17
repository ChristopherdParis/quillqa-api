import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateTenantUseCase } from '../../../application/tenant/use-cases/create-tenant.use-case';
import { GetTenantUseCase } from '../../../application/tenant/use-cases/get-tenant.use-case';
import { GetTenantBySlugUseCase } from '../../../application/tenant/use-cases/get-tenant-by-slug.use-case';
import { ListTenantsUseCase } from '../../../application/tenant/use-cases/list-tenants.use-case';
import { ChangePlanUseCase } from '../../../application/tenant/use-cases/change-plan.use-case';
import { CloseTenantUseCase } from '../../../application/tenant/use-cases/close-tenant.use-case';
import { ReopenTenantUseCase } from '../../../application/tenant/use-cases/reopen-tenant.use-case';
import { CreateTenantInputDto } from '../../../application/tenant/dtos/create-tenant.dto';
import { ChangePlanDto } from '../../../application/tenant/dtos/change-plan.dto';
import { TenantPlan } from '../../../domain/tenant/tenant';
import { ListTenantUsersUseCase } from '../../../application/tenant/use-cases/list-tenant-users.use-case';
import { CreateTenantUserUseCase } from '../../../application/tenant/use-cases/create-tenant-user.use-case';
import { CreateTenantUserDto } from '../../../application/tenant/dtos/create-tenant-user.dto';

interface TenantRouteParams {
  id: string;
}

@Controller('tenants')
export class TenantController {
  constructor(
    private readonly createTenantUseCase: CreateTenantUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly getTenantBySlugUseCase: GetTenantBySlugUseCase,
    private readonly listTenantsUseCase: ListTenantsUseCase,
    private readonly changePlanUseCase: ChangePlanUseCase,
    private readonly closeTenantUseCase: CloseTenantUseCase,
    private readonly reopenTenantUseCase: ReopenTenantUseCase,
    private readonly listTenantUsersUseCase: ListTenantUsersUseCase,
    private readonly createTenantUserUseCase: CreateTenantUserUseCase,
  ) {}

  @Post()
  create(@Body() body: CreateTenantInputDto & { plan?: TenantPlan }) {
    const payload = {
      ...body,
      plan: body.plan ?? TenantPlan.STARTER,
    };
    return this.createTenantUseCase.execute(payload);
  }

  @Get()
  list() {
    return this.listTenantsUseCase.execute();
  }

  @Get('slug/:slug')
  getBySlug(@Param('slug') slug: string) {
    return this.getTenantBySlugUseCase.execute(slug);
  }

  @Get(':id')
  get(@Param() params: TenantRouteParams) {
    return this.getTenantUseCase.execute(params.id);
  }

  @Get(':id/users')
  listUsers(@Param() params: TenantRouteParams) {
    return this.listTenantUsersUseCase.execute(params.id);
  }

  @Post(':id/users')
  createUser(@Param() params: TenantRouteParams, @Body() body: CreateTenantUserDto) {
    return this.createTenantUserUseCase.execute(params.id, body);
  }

  @Patch(':id/plan')
  changePlan(@Param() params: TenantRouteParams, @Body() body: ChangePlanDto) {
    return this.changePlanUseCase.execute(params.id, body);
  }

  @Patch(':id/close')
  close(@Param() params: TenantRouteParams) {
    return this.closeTenantUseCase.execute(params.id);
  }

  @Patch(':id/reopen')
  reopen(@Param() params: TenantRouteParams) {
    return this.reopenTenantUseCase.execute(params.id);
  }
}
