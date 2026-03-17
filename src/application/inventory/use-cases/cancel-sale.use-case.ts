import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  SALES_ORDER_REPOSITORY,
  STOCK_LEVEL_REPOSITORY,
  STOCK_MOVEMENT_REPOSITORY,
} from '../inventory.tokens';
import { SalesOrderRecord, SalesOrderRepository } from '../ports/outbound/sales-order.repository';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { StockMovementRepository } from '../ports/outbound/stock-movement.repository';
import { SalesOrderStatus } from '../../../domain/inventory/sales-order';
import { StockMovement, StockMovementType } from '../../../domain/inventory/stock-movement';
import { StockLevel } from '../../../domain/inventory/stock-level';

@Injectable()
export class CancelSaleUseCase {
  constructor(
    @Inject(SALES_ORDER_REPOSITORY)
    private readonly salesOrderRepository: SalesOrderRepository,
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY)
    private readonly stockMovementRepository: StockMovementRepository,
  ) {}

  async execute(
    tenantId: string,
    saleId: string,
    _reason?: string,
  ): Promise<SalesOrderRecord> {
    const sale = await this.salesOrderRepository.findById(tenantId, saleId);
    if (!sale) {
      throw new NotFoundException('Venta no encontrada');
    }

    if (sale.getStatus() === SalesOrderStatus.CANCELLED) {
      const canceledOrder = await this.salesOrderRepository.findByIdWithLines(tenantId, saleId);
      if (!canceledOrder) {
        throw new NotFoundException('Venta no encontrada');
      }
      return canceledOrder;
    }

    const lines = sale.getLines();
    if (sale.getStatus() === SalesOrderStatus.SHIPPED) {
      for (const line of lines) {
        const stockLevel = await this.stockLevelRepository.findByTenantProductWarehouse(
          tenantId,
          line.getProductId(),
          sale.getWarehouseId(),
        );

        const availableStock = stockLevel ?? StockLevel.create({
          tenantId,
          productId: line.getProductId(),
          warehouseId: sale.getWarehouseId(),
        });
        availableStock.increase(line.getQuantity());
        await this.stockLevelRepository.save(availableStock);

        await this.stockMovementRepository.save(
          StockMovement.create({
            id: randomUUID(),
            tenantId,
            productId: line.getProductId(),
            warehouseId: sale.getWarehouseId(),
            type: StockMovementType.ADJUSTMENT_IN,
            quantity: line.getQuantity(),
            referenceType: 'SALE_CANCEL',
            referenceId: sale.getId(),
            unitCost: 0,
          }),
        );
      }
    } else if (sale.getStatus() !== SalesOrderStatus.OPEN) {
      throw new BadRequestException('Estado de venta inválido para anulación');
    }

    sale.markCancelled();
    await this.salesOrderRepository.save(sale);

    const canceledOrder = await this.salesOrderRepository.findByIdWithLines(tenantId, saleId);
    if (!canceledOrder) {
      throw new NotFoundException('Venta no encontrada');
    }

    return canceledOrder;
  }
}
