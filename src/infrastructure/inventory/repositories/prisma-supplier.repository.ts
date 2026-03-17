import { Injectable } from '@nestjs/common';
import { Supplier } from '../../../domain/inventory/supplier';
import { SupplierRepository } from '../../../application/inventory/ports/outbound/supplier.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaSupplierRepository implements SupplierRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(supplier: Supplier): Promise<void> {
    const data = supplier.toPayload();
    await this.prisma.supplier.upsert({
      where: { id: data.id },
      update: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        updatedAt: new Date(data.updatedAt),
      },
      create: {
        id: data.id,
        tenantId: data.tenantId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
  }

  async findAllByTenant(tenantId: string): Promise<Supplier[]> {
    const suppliers = await this.prisma.supplier.findMany({ where: { tenantId } });
    return suppliers.map((supplier) =>
      Supplier.fromPersistence({
        id: supplier.id,
        tenantId: supplier.tenantId,
        name: supplier.name,
        email: supplier.email,
        phone: supplier.phone,
        createdAt: supplier.createdAt.toISOString(),
        updatedAt: supplier.updatedAt.toISOString(),
      }),
    );
  }

  async findById(tenantId: string, id: string): Promise<Supplier | null> {
    const supplier = await this.prisma.supplier.findFirst({ where: { id, tenantId } });
    if (!supplier) {
      return null;
    }

    return Supplier.fromPersistence({
      id: supplier.id,
      tenantId: supplier.tenantId,
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      createdAt: supplier.createdAt.toISOString(),
      updatedAt: supplier.updatedAt.toISOString(),
    });
  }
}

