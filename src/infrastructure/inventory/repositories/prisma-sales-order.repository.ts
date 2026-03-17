import { Injectable } from '@nestjs/common';
import { SalesOrder, SalesOrderLine, SalesOrderStatus } from '../../../domain/inventory/sales-order';
import { SalesOrderRepository, SalesOrderRecord } from '../../../application/inventory/ports/outbound/sales-order.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaSalesOrderRepository implements SalesOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(order: SalesOrder): Promise<void> {
    const payload = order.toPayload();
    await this.prisma.salesOrder.upsert({
      where: { id: payload.id },
      update: {
        status: payload.status,
        customerId: payload.customerId,
      },
      create: {
        id: payload.id,
        tenantId: payload.tenantId,
        customerId: payload.customerId,
        warehouseId: payload.warehouseId,
        status: payload.status,
        createdAt: new Date(payload.createdAt),
      },
    });
    await this.prisma.salesOrderLine.deleteMany({ where: { salesOrderId: payload.id } });
    await this.prisma.salesOrderLine.createMany({
      data: payload.lines.map((line) => ({
        id: line.id,
        salesOrderId: payload.id,
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
    });
  }

  async findById(tenantId: string, id: string): Promise<SalesOrder | null> {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id, tenantId },
      include: { lines: true },
    });
    if (!order) {
      return null;
    }

    const salesOrder = SalesOrder.fromPersistence({
      id: order.id,
      tenantId: order.tenantId,
      customerId: order.customerId,
      warehouseId: order.warehouseId,
      status: order.status as SalesOrderStatus,
      createdAt: order.createdAt.toISOString(),
    });

    order.lines.forEach((line) =>
      salesOrder.addLine(
        SalesOrderLine.create({
          id: line.id,
          productId: line.productId,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
        }),
      ),
    );

    return salesOrder;
  }

  async findByTenant(tenantId: string, options?: {
    status?: string;
    from?: Date;
    to?: Date;
    limit?: number;
    offset?: number;
  }): Promise<SalesOrderRecord[]> {
    const status = options?.status?.trim();
    const statusFilter = status && Object.values(SalesOrderStatus).includes(status as SalesOrderStatus)
      ? (status as SalesOrderStatus)
      : undefined;

    const orderByDate = { createdAt: 'desc' as const };
    const where: { tenantId: string; status?: SalesOrderStatus; createdAt?: { gte?: Date; lte?: Date } } = {
      tenantId,
      ...(statusFilter ? { status: statusFilter } : {}),
    };

    if (options?.from || options?.to) {
      where.createdAt = {};
      if (options.from) {
        where.createdAt.gte = options.from;
      }
      if (options.to) {
        const until = new Date(options.to);
        until.setHours(23, 59, 59, 999);
        where.createdAt.lte = until;
      }
    }

    const orders = await this.prisma.salesOrder.findMany({
      where,
      include: {
        lines: {
          include: {
            product: { select: { name: true } },
          },
        },
      },
      orderBy: orderByDate,
      skip: options?.offset,
      take: options?.limit ?? 200,
    });

    return orders.map((order) => this.mapToRecord(order));
  }

  async findByIdWithLines(tenantId: string, id: string): Promise<SalesOrderRecord | null> {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id, tenantId },
      include: {
        lines: {
          include: {
            product: { select: { name: true } },
          },
        },
      },
    });

    if (!order) {
      return null;
    }

    return this.mapToRecord(order);
  }

  private mapToRecord(order: {
    id: string;
    tenantId: string;
    customerId: string | null;
    warehouseId: string;
    status: string;
    createdAt: Date;
    lines: Array<{
      id: string;
      productId: string;
      quantity: number;
      unitPrice: number;
      product?: {
        name: string;
      } | null;
    }>;
  }): SalesOrderRecord {
    return {
      id: order.id,
      tenantId: order.tenantId,
      customerId: order.customerId,
      warehouseId: order.warehouseId,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      lines: order.lines.map((line) => ({
        id: line.id,
        productId: line.productId,
        productName: line.product?.name ?? line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
    };
  }
}
