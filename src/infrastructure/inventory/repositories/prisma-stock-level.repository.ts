import { Injectable } from '@nestjs/common';
import { StockLevel } from '../../../domain/inventory/stock-level';
import { StockLevelRepository } from '../../../application/inventory/ports/outbound/stock-level.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaStockLevelRepository implements StockLevelRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(stockLevel: StockLevel): Promise<void> {
    const data = stockLevel.toPayload();
    await this.prisma.stockLevel.upsert({
      where: {
        tenantId_productId_warehouseId: {
          tenantId: data.tenantId,
          productId: data.productId,
          warehouseId: data.warehouseId,
        },
      },
      update: {
        quantityOnHand: data.quantityOnHand,
        reservedQty: data.reserved,
        lastUpdated: new Date(data.lastUpdated),
      },
      create: {
        tenantId: data.tenantId,
        productId: data.productId,
        warehouseId: data.warehouseId,
        quantityOnHand: data.quantityOnHand,
        reservedQty: data.reserved,
        lastUpdated: new Date(data.lastUpdated),
      },
    });
  }

  async findByTenant(tenantId: string): Promise<StockLevel[]> {
    const stock = await this.prisma.stockLevel.findMany({
      where: { tenantId },
      orderBy: { productId: 'asc' },
    });

    return stock.map((row) =>
      StockLevel.fromPersistence({
        tenantId: row.tenantId,
        productId: row.productId,
        warehouseId: row.warehouseId,
        quantityOnHand: row.quantityOnHand,
        reserved: row.reservedQty,
        lastUpdated: row.lastUpdated.toISOString(),
      }),
    );
  }

  async findByProduct(tenantId: string, productId: string): Promise<StockLevel[]> {
    const stock = await this.prisma.stockLevel.findMany({
      where: { tenantId, productId },
      orderBy: { warehouseId: 'asc' },
    });

    return stock.map((row) =>
      StockLevel.fromPersistence({
        tenantId: row.tenantId,
        productId: row.productId,
        warehouseId: row.warehouseId,
        quantityOnHand: row.quantityOnHand,
        reserved: row.reservedQty,
        lastUpdated: row.lastUpdated.toISOString(),
      }),
    );
  }

  async findByTenantProductWarehouse(
    tenantId: string,
    productId: string,
    warehouseId: string,
  ): Promise<StockLevel | null> {
    const row = await this.prisma.stockLevel.findUnique({
      where: {
        tenantId_productId_warehouseId: {
          tenantId,
          productId,
          warehouseId,
        },
      },
    });

    if (!row) {
      return null;
    }

    return StockLevel.fromPersistence({
      tenantId: row.tenantId,
      productId: row.productId,
      warehouseId: row.warehouseId,
      quantityOnHand: row.quantityOnHand,
      reserved: row.reservedQty,
      lastUpdated: row.lastUpdated.toISOString(),
    });
  }
}
