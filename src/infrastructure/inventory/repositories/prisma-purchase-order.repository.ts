import { Injectable } from '@nestjs/common';
import { PurchaseOrder, PurchaseOrderLine, PurchaseOrderLinePayload, PurchaseOrderStatus } from '../../../domain/inventory/purchase-order';
import { PurchaseOrderRepository } from '../../../application/inventory/ports/outbound/purchase-order.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaPurchaseOrderRepository implements PurchaseOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(order: PurchaseOrder): Promise<void> {
    const payload = order.toPayload();

    await this.prisma.purchaseOrder.upsert({
      where: { id: payload.id },
      update: {
        status: payload.status,
        supplierId: payload.supplierId,
      },
      create: {
        id: payload.id,
        tenantId: payload.tenantId,
        supplierId: payload.supplierId,
        warehouseId: payload.warehouseId,
        status: payload.status,
        createdAt: new Date(payload.createdAt),
      },
    });
    // reemplazar líneas para mantener consistencia
    await this.prisma.purchaseOrderLine.deleteMany({ where: { purchaseOrderId: payload.id } });
    await this.prisma.purchaseOrderLine.createMany({
      data: payload.lines.map((line: PurchaseOrderLinePayload) => ({
        id: line.id,
        purchaseOrderId: payload.id,
        productId: line.productId,
        quantity: line.quantity,
        unitCost: line.unitCost,
      })),
    });
  }

  async findById(tenantId: string, id: string): Promise<PurchaseOrder | null> {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
      include: { lines: true },
    });
    if (!order) {
      return null;
    }

    const purchaseOrder = PurchaseOrder.fromPersistence({
      id: order.id,
      tenantId: order.tenantId,
      supplierId: order.supplierId,
      warehouseId: order.warehouseId,
      status: order.status as PurchaseOrderStatus,
      createdAt: order.createdAt.toISOString(),
    });

    order.lines.forEach((line) =>
      purchaseOrder.addLine(
        PurchaseOrderLine.create({
          id: line.id,
          productId: line.productId,
          quantity: line.quantity,
          unitCost: line.unitCost,
        }),
      ),
    );

    return purchaseOrder;
  }
}
