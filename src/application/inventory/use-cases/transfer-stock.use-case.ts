import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TransferStockDto } from '../dtos/transfer-stock.dto';
import { StockLevel, StockInsufficientError } from '../../../domain/inventory/stock-level';
import { StockMovement, StockMovementType } from '../../../domain/inventory/stock-movement';
import { WAREHOUSE_REPOSITORY, STOCK_LEVEL_REPOSITORY, STOCK_MOVEMENT_REPOSITORY, PRODUCT_REPOSITORY } from '../inventory.tokens';
import { WarehouseRepository } from '../ports/outbound/warehouse.repository';
import { ProductRepository } from '../ports/outbound/product.repository';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { StockMovementRepository } from '../ports/outbound/stock-movement.repository';

@Injectable()
export class TransferStockUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly warehouseRepository: WarehouseRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY)
    private readonly stockMovementRepository: StockMovementRepository,
  ) {}

  async execute(tenantId: string, input: TransferStockDto) {
    const fromWarehouse = await this.warehouseRepository.findById(tenantId, input.fromWarehouseId);
    const toWarehouse = await this.warehouseRepository.findById(tenantId, input.toWarehouseId);

    if (!fromWarehouse || !toWarehouse) {
      throw new NotFoundException('Bodega origen o destino inválida');
    }
    if (input.fromWarehouseId === input.toWarehouseId) {
      throw new BadRequestException('La bodega origen y destino deben ser diferentes');
    }
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      throw new BadRequestException('La cantidad debe ser un entero positivo');
    }

    const product = await this.productRepository.findById(tenantId, input.productId);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    const fromStock =
      (await this.stockLevelRepository.findByTenantProductWarehouse(
        tenantId,
        input.productId,
        input.fromWarehouseId,
      )) ?? StockLevel.create({ tenantId, productId: input.productId, warehouseId: input.fromWarehouseId });

    const toStock =
      (await this.stockLevelRepository.findByTenantProductWarehouse(
        tenantId,
        input.productId,
        input.toWarehouseId,
      )) ?? StockLevel.create({ tenantId, productId: input.productId, warehouseId: input.toWarehouseId });

    try {
      fromStock.decrease(input.quantity);
      toStock.increase(input.quantity);
    } catch (error) {
      if (error instanceof StockInsufficientError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }

    await this.stockLevelRepository.save(fromStock);
    await this.stockLevelRepository.save(toStock);

    const referenceId = randomUUID();
    await this.stockMovementRepository.save(
      StockMovement.create({
        id: randomUUID(),
        tenantId,
        productId: input.productId,
        warehouseId: input.fromWarehouseId,
        type: StockMovementType.TRANSFER_OUT,
        quantity: input.quantity,
        referenceType: 'TRANSFER',
        referenceId,
      }),
    );
    await this.stockMovementRepository.save(
      StockMovement.create({
        id: randomUUID(),
        tenantId,
        productId: input.productId,
        warehouseId: input.toWarehouseId,
        type: StockMovementType.TRANSFER_IN,
        quantity: input.quantity,
        referenceType: 'TRANSFER',
        referenceId,
      }),
    );

    return {
      tenantId,
      productId: input.productId,
      fromWarehouseId: input.fromWarehouseId,
      toWarehouseId: input.toWarehouseId,
      quantity: input.quantity,
    };
  }
}

