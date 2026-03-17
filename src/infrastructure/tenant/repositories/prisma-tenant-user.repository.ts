import { Injectable } from '@nestjs/common';
import { TenantUser, TenantUserRole } from '../../../domain/tenant/tenant-user';
import { TenantUserRepository } from '../../../domain/tenant/tenant-user.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaTenantUserRepository implements TenantUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(user: TenantUser): Promise<void> {
    const data = user.toPayload();

    await this.prisma.tenantUser.upsert({
      where: { id: data.id },
      update: {
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        isActive: data.isActive,
        updatedAt: new Date(data.updatedAt),
      },
      create: {
        id: data.id,
        tenantId: data.tenantId,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        isActive: data.isActive,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
  }

  async findAllByTenant(tenantId: string): Promise<TenantUser[]> {
    const users = await this.prisma.tenantUser.findMany({
      where: { tenantId },
      orderBy: [{ role: 'asc' }, { fullName: 'asc' }],
    });

    return users.map((user) =>
      TenantUser.fromPersistence({
        id: user.id,
        tenantId: user.tenantId,
        fullName: user.fullName,
        email: user.email,
        role: user.role as TenantUserRole,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      }),
    );
  }

  async existsByEmail(tenantId: string, email: string): Promise<boolean> {
    const user = await this.prisma.tenantUser.findFirst({
      where: {
        tenantId,
        email: { equals: email, mode: 'insensitive' },
      },
      select: { id: true },
    });

    return Boolean(user);
  }
}
