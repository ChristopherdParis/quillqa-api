import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ReceivePurchaseDto } from '../dtos/receive-purchase.dto';
import { StockLevel } from '../../../domain/inventory/stock-level';
import { StockMovement, StockMovementType } from '../../../domain/inventory/stock-movement';
import { PurchaseOrder, PurchaseOrderLine } from '../../../domain/inventory/purchase-order';
import { WAREHOUSE_REPOSITORY, STOCK_LEVEL_REPOSITORY, STOCK_MOVEMENT_REPOSITORY, PRODUCT_REPOSITORY, PURCHASE_ORDER_REPOSITORY } from '../inventory.tokens';
import { WarehouseRepository } from '../ports/outbound/warehouse.repository';
import { ProductRepository } from '../ports/outbound/product.repository';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { StockMovementRepository } from '../ports/outbound/stock-movement.repository';
import { PurchaseOrderRepository } from '../ports/outbound/purchase-order.repository';

@Injectable()
export class ReceivePurchaseUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly warehouseRepository: WarehouseRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY)
    private readonly stockMovementRepository: StockMovementRepository,
    @Inject(PURCHASE_ORDER_REPOSITORY)
    private readonly purchaseOrderRepository: PurchaseOrderRepository,
  ) {}

  async execute(tenantId: string, input: ReceivePurchaseDto) {
    if (!input.lines?.length) {
      throw new BadRequestException('Debes enviar al menos una línea');
    }

    const warehouseId = await this.resolveWarehouse(tenantId, input.warehouseId);
    const lines: PurchaseOrderLine[] = [];
    const movements: StockMovement[] = [];

    for (const line of input.lines) {
      const quantity = line.quantity;
      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new BadRequestException('La cantidad debe ser entero positivo');
      }
      if (line.unitCost < 0) {
        throw new BadRequestException('El costo unitario no puede ser negativo');
      }
      if (!line.productId) {
        throw new BadRequestException('El producto es obligatorio');
      }

      const product = await this.productRepository.findById(tenantId, line.productId);
      if (!product) {
        throw new NotFoundException('Producto no encontrado');
      }

      const current = await this.stockLevelRepository.findByTenantProductWarehouse(
        tenantId,
        line.productId,
        warehouseId,
      );

      const stockLevel = current ?? StockLevel.create({ tenantId, productId: line.productId, warehouseId });
      stockLevel.increase(quantity);
      await this.stockLevelRepository.save(stockLevel);

      const movement = StockMovement.create({
        id: randomUUID(),
        tenantId,
        productId: line.productId,
        warehouseId,
        type: StockMovementType.PURCHASE_RECEIPT,
        quantity,
        unitCost: line.unitCost,
        referenceType: 'PURCHASE',
      });
      movements.push(movement);

      lines.push(
        PurchaseOrderLine.create({
          id: randomUUID(),
          productId: line.productId,
          quantity,
          unitCost: line.unitCost,
        }),
      );
    }

    const order = PurchaseOrder.create({
      id: randomUUID(),
      tenantId,
      supplierId: input.supplierId ?? null,
      warehouseId,
      lines,
    });
    order.markReceived();

    for (const movement of movements) {
      await this.stockMovementRepository.save(movement);
    }
    await this.purchaseOrderRepository.save(order);

    return {
      tenantId,
      warehouseId,
      order,
      movements: movements.map((movement) => movement.toPayload()),
    };
  }

  private async resolveWarehouse(tenantId: string, warehouseId?: string) {
    if (warehouseId) {
      const warehouse = await this.warehouseRepository.findById(tenantId, warehouseId);
      if (!warehouse) {
        throw new NotFoundException('Bodega no encontrada');
      }
      if (!warehouse.getIsActive()) {
        throw new ConflictException('La bodega está desactivada');
      }
      return warehouse.getId();
    }

    const defaultWarehouse = await this.warehouseRepository.getDefaultForTenant(tenantId);
    if (!defaultWarehouse) {
      throw new NotFoundException('No existe bodega por defecto para este tenant');
    }
    return defaultWarehouse.getId();
  }
}

