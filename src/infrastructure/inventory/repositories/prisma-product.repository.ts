import { Injectable } from '@nestjs/common';
import { Product } from '../../../domain/inventory/product';
import { ProductRepository } from '../../../application/inventory/ports/outbound/product.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaProductRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(product: Product): Promise<void> {
    const data = product.toPayload();
    await this.prisma.product.upsert({
      where: { id: data.id },
      update: {
        sku: data.sku,
        name: data.name,
        description: data.description,
        categoryId: data.categoryId,
        unit: data.unit,
        unitCost: data.unitCost,
        unitSale: data.unitSale,
        reorderPoint: data.reorderPoint,
        isActive: data.active,
        updatedAt: new Date(data.updatedAt),
      },
      create: {
        id: data.id,
        tenantId: data.tenantId,
        sku: data.sku,
        name: data.name,
        description: data.description,
        categoryId: data.categoryId,
        unit: data.unit,
        unitCost: data.unitCost,
        unitSale: data.unitSale,
        reorderPoint: data.reorderPoint,
        isActive: data.active,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
  }

  async deleteById(_tenantId: string, id: string): Promise<void> {
    await this.prisma.product.delete({
      where: { id },
    });
  }

  async findAllByTenant(tenantId: string): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: { tenantId },
      orderBy: [{ categoryId: 'asc' }, { name: 'asc' }],
    });

    return products.map((product) =>
      Product.fromPersistence({
        id: product.id,
        tenantId: product.tenantId,
        sku: product.sku,
        name: product.name,
        description: product.description,
        categoryId: product.categoryId,
        unit: product.unit,
        unitCost: product.unitCost,
        unitSale: product.unitSale,
        reorderPoint: product.reorderPoint,
        active: product.isActive,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
      }),
    );
  }

  async findById(tenantId: string, id: string): Promise<Product | null> {
    const product = await this.prisma.product.findFirst({ where: { id, tenantId } });

    if (!product) {
      return null;
    }

    return Product.fromPersistence({
      id: product.id,
      tenantId: product.tenantId,
      sku: product.sku,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      unit: product.unit,
      unitCost: product.unitCost,
      unitSale: product.unitSale,
      reorderPoint: product.reorderPoint,
      active: product.isActive,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    });
  }

  async findBySku(tenantId: string, sku: string): Promise<Product | null> {
    const product = await this.prisma.product.findFirst({
      where: { tenantId, sku: { equals: sku, mode: 'insensitive' } },
    });

    if (!product) {
      return null;
    }

    return Product.fromPersistence({
      id: product.id,
      tenantId: product.tenantId,
      sku: product.sku,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      unit: product.unit,
      unitCost: product.unitCost,
      unitSale: product.unitSale,
      reorderPoint: product.reorderPoint,
      active: product.isActive,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    });
  }
}
