import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ShipSaleDto } from '../dtos/ship-sale.dto';
import { StockLevel, StockInsufficientError } from '../../../domain/inventory/stock-level';
import { StockMovement, StockMovementType } from '../../../domain/inventory/stock-movement';
import { SalesOrder, SalesOrderLine } from '../../../domain/inventory/sales-order';
import {
  WAREHOUSE_REPOSITORY,
  STOCK_LEVEL_REPOSITORY,
  STOCK_MOVEMENT_REPOSITORY,
  PRODUCT_REPOSITORY,
  SALES_ORDER_REPOSITORY,
  CUSTOMER_REPOSITORY,
} from '../inventory.tokens';
import { WarehouseRepository } from '../ports/outbound/warehouse.repository';
import { ProductRepository } from '../ports/outbound/product.repository';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { StockMovementRepository } from '../ports/outbound/stock-movement.repository';
import { SalesOrderRecord, SalesOrderRepository } from '../ports/outbound/sales-order.repository';
import { CustomerRepository } from '../ports/outbound/customer.repository';

@Injectable()
export class ShipSaleUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly warehouseRepository: WarehouseRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY)
    private readonly stockMovementRepository: StockMovementRepository,
    @Inject(SALES_ORDER_REPOSITORY)
    private readonly salesOrderRepository: SalesOrderRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(tenantId: string, input: ShipSaleDto): Promise<SalesOrderRecord> {
    if (!input.lines?.length) {
      throw new BadRequestException('Debes enviar al menos una línea');
    }

    const warehouseId = await this.resolveWarehouse(tenantId, input.warehouseId);
    const lines: SalesOrderLine[] = [];
    const movements: StockMovement[] = [];
    const orderId = randomUUID();

    if (input.customerId) {
      const customer = await this.customerRepository.findById(tenantId, input.customerId);
      if (!customer) {
        throw new NotFoundException('Cliente no encontrado');
      }
    }

    for (const line of input.lines) {
      const quantity = line.quantity;
      const unitPrice = line.unitPrice ?? undefined;
      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new BadRequestException('La cantidad debe ser entero positivo');
      }
      if (unitPrice !== undefined && (!Number.isFinite(unitPrice) || unitPrice < 0)) {
        throw new BadRequestException('El precio unitario no es valido');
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
      if (!current) {
        throw new ConflictException('No hay stock para el producto en esta bodega');
      }

      try {
        current.decrease(quantity);
      } catch (error) {
        if (error instanceof StockInsufficientError) {
          throw new ConflictException(error.message);
        }
        throw error;
      }

      await this.stockLevelRepository.save(current);

      movements.push(
        StockMovement.create({
          id: randomUUID(),
          tenantId,
          productId: line.productId,
          warehouseId,
          type: StockMovementType.SALE_SHIPMENT,
          quantity,
          referenceType: 'SALE',
          referenceId: orderId,
        }),
      );

      lines.push(
        SalesOrderLine.create({
          id: randomUUID(),
          productId: line.productId,
          quantity,
          unitPrice: unitPrice ?? product.getUnitSale(),
        }),
      );
    }

    const order = SalesOrder.create({
      id: orderId,
      tenantId,
      customerId: input.customerId ?? null,
      warehouseId,
      lines,
    });
    order.markShipped();

    for (const movement of movements) {
      await this.stockMovementRepository.save(movement);
    }

    await this.salesOrderRepository.save(order);
    const createdOrder = await this.salesOrderRepository.findByIdWithLines(tenantId, order.getId());
    if (!createdOrder) {
      throw new NotFoundException('No se pudo recuperar la venta creada');
    }

    return createdOrder;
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
