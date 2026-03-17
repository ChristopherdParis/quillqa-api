import { Injectable } from '@nestjs/common';
import { Warehouse } from '../../../domain/inventory/warehouse';
import { WarehouseRepository } from '../../../application/inventory/ports/outbound/warehouse.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaWarehouseRepository implements WarehouseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(warehouse: Warehouse): Promise<void> {
    const data = warehouse.toPayload();
    await this.prisma.warehouse.upsert({
      where: { id: data.id },
      update: {
        name: data.name,
        isDefault: data.isDefault,
        isActive: data.isActive,
        updatedAt: new Date(),
      },
      create: {
        id: data.id,
        tenantId: data.tenantId,
        name: data.name,
        isDefault: data.isDefault,
        isActive: data.isActive,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
    if (data.isDefault) {
      await this.prisma.warehouse.updateMany({
        where: {
          tenantId: data.tenantId,
          id: { not: data.id },
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }
  }

  async findAllByTenant(tenantId: string): Promise<Warehouse[]> {
    const warehouses = await this.prisma.warehouse.findMany({
      where: { tenantId },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });

    return warehouses.map((warehouse) =>
      Warehouse.fromPersistence({
        id: warehouse.id,
        tenantId: warehouse.tenantId,
        name: warehouse.name,
        isDefault: warehouse.isDefault,
        isActive: warehouse.isActive,
        createdAt: warehouse.createdAt.toISOString(),
        updatedAt: warehouse.updatedAt.toISOString(),
      }),
    );
  }

  async findById(tenantId: string, id: string): Promise<Warehouse | null> {
    const warehouse = await this.prisma.warehouse.findFirst({ where: { id, tenantId } });
    if (!warehouse) {
      return null;
    }
    return Warehouse.fromPersistence({
      id: warehouse.id,
      tenantId: warehouse.tenantId,
      name: warehouse.name,
      isDefault: warehouse.isDefault,
      isActive: warehouse.isActive,
      createdAt: warehouse.createdAt.toISOString(),
      updatedAt: warehouse.updatedAt.toISOString(),
    });
  }

  async findByName(tenantId: string, name: string): Promise<Warehouse | null> {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { tenantId, name: { equals: name, mode: 'insensitive' } },
    });
    if (!warehouse) {
      return null;
    }
    return Warehouse.fromPersistence({
      id: warehouse.id,
      tenantId: warehouse.tenantId,
      name: warehouse.name,
      isDefault: warehouse.isDefault,
      isActive: warehouse.isActive,
      createdAt: warehouse.createdAt.toISOString(),
      updatedAt: warehouse.updatedAt.toISOString(),
    });
  }

  async getDefaultForTenant(tenantId: string): Promise<Warehouse | null> {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { tenantId, isDefault: true },
    });
    if (!warehouse) {
      return null;
    }
    return Warehouse.fromPersistence({
      id: warehouse.id,
      tenantId: warehouse.tenantId,
      name: warehouse.name,
      isDefault: warehouse.isDefault,
      isActive: warehouse.isActive,
      createdAt: warehouse.createdAt.toISOString(),
      updatedAt: warehouse.updatedAt.toISOString(),
    });
  }
}

