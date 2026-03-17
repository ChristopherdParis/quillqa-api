import { Injectable } from '@nestjs/common';
import { StockMovement } from '../../../domain/inventory/stock-movement';
import { StockMovementQuery, StockMovementRepository } from '../../../application/inventory/ports/outbound/stock-movement.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaStockMovementRepository implements StockMovementRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(movement: StockMovement): Promise<void> {
    const data = movement.toPayload();
    await this.prisma.stockMovement.create({
      data: {
        id: data.id,
        tenantId: data.tenantId,
        productId: data.productId,
        warehouseId: data.warehouseId,
        type: data.type,
        quantity: data.quantity,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
        unitCost: data.unitCost ?? 0,
        createdAt: new Date(data.createdAt),
      },
    });
  }

  async findByTenant(tenantId: string, query?: StockMovementQuery): Promise<StockMovement[]> {
    const where: {
      tenantId: string;
      productId?: string;
      warehouseId?: string;
      referenceType?: string;
      referenceId?: string;
      createdAt?: { gte?: Date; lte?: Date };
    } = { tenantId };

    if (query?.productId) {
      where.productId = query.productId;
    }

    if (query?.warehouseId) {
      where.warehouseId = query.warehouseId;
    }

    if (query?.referenceType) {
      where.referenceType = query.referenceType;
    }

    if (query?.referenceId) {
      where.referenceId = query.referenceId;
    }

    if (query?.from || query?.to) {
      where.createdAt = {};
      if (query.from) {
        where.createdAt.gte = query.from;
      }
      if (query.to) {
        const until = new Date(query.to);
        until.setHours(23, 59, 59, 999);
        where.createdAt.lte = until;
      }
    }

    const movements = await this.prisma.stockMovement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: query?.offset,
      take: query?.limit ?? 200,
    });

    return movements.map((movement) =>
      StockMovement.fromPersistence({
        id: movement.id,
        tenantId: movement.tenantId,
        productId: movement.productId,
        warehouseId: movement.warehouseId,
        type: movement.type as any,
        quantity: movement.quantity,
        referenceType: movement.referenceType,
        referenceId: movement.referenceId,
        unitCost: movement.unitCost,
        createdAt: movement.createdAt.toISOString(),
      }),
    );
  }
}
