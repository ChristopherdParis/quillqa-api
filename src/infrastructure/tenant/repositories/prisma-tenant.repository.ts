import { Injectable } from '@nestjs/common';
import { Tenant, TenantPlan, TenantStatus } from '../../../domain/tenant/tenant';
import { TenantRepository } from '../../../domain/tenant/tenant.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaTenantRepository implements TenantRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(tenant: Tenant): Promise<void> {
    const data = tenant.toRepositoryInput();
    await this.prisma.tenant.upsert({
      where: { id: data.id },
      update: {
        name: data.name,
        slug: data.slug,
        ownerEmail: data.ownerEmail,
        plan: data.plan,
        status: data.status,
        updatedAt: new Date(),
      },
      create: {
        id: data.id,
        name: data.name,
        slug: data.slug,
        ownerEmail: data.ownerEmail,
        plan: data.plan,
        status: data.status,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
  }

  async findById(id: string): Promise<Tenant | null> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      return null;
    }

    return Tenant.fromPersistence({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      ownerEmail: tenant.ownerEmail,
      plan: tenant.plan as TenantPlan,
      status: tenant.status as TenantStatus,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    });
  }

  async findAll(): Promise<Tenant[]> {
    const tenants = await this.prisma.tenant.findMany({ orderBy: { createdAt: 'desc' } });
    return tenants.map((tenant) =>
      Tenant.fromPersistence({
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        ownerEmail: tenant.ownerEmail,
        plan: tenant.plan as TenantPlan,
        status: tenant.status as TenantStatus,
        createdAt: tenant.createdAt.toISOString(),
        updatedAt: tenant.updatedAt.toISOString(),
      }),
    );
  }

  async existsByName(name: string): Promise<boolean> {
    const tenant = await this.prisma.tenant.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
      select: { id: true },
    });

    return Boolean(tenant);
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    const tenant = await this.prisma.tenant.findFirst({
      where: { slug: { equals: slug, mode: 'insensitive' } },
    });

    if (!tenant) {
      return null;
    }

    return Tenant.fromPersistence({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      ownerEmail: tenant.ownerEmail,
      plan: tenant.plan as TenantPlan,
      status: tenant.status as TenantStatus,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    });
  }

  async existsBySlug(slug: string): Promise<boolean> {
    const tenant = await this.prisma.tenant.findFirst({
      where: { slug: { equals: slug, mode: 'insensitive' } },
      select: { id: true },
    });

    return Boolean(tenant);
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.tenant.delete({ where: { id } });
  }
}
