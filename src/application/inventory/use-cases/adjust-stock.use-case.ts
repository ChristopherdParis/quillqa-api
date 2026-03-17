import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AdjustStockDto } from '../dtos/adjust-stock.dto';
import { StockLevel, StockInsufficientError } from '../../../domain/inventory/stock-level';
import { StockMovement, StockMovementType } from '../../../domain/inventory/stock-movement';
import {
  WAREHOUSE_REPOSITORY,
  STOCK_LEVEL_REPOSITORY,
  STOCK_MOVEMENT_REPOSITORY,
} from '../inventory.tokens';
import { WarehouseRepository } from '../ports/outbound/warehouse.repository';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { StockMovementRepository } from '../ports/outbound/stock-movement.repository';

@Injectable()
export class AdjustStockUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly warehouseRepository: WarehouseRepository,
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY)
    private readonly stockMovementRepository: StockMovementRepository,
  ) {}

  async execute(tenantId: string, input: AdjustStockDto) {
    if (!Number.isInteger(input.delta) || input.delta === 0) {
      throw new BadRequestException('El ajuste debe ser un entero distinto de cero');
    }

    const warehouseId = await this.resolveWarehouse(tenantId, input.warehouseId);
    const stock = await this.stockLevelRepository.findByTenantProductWarehouse(
      tenantId,
      input.productId,
      warehouseId,
    );

    const level = stock ?? StockLevel.create({ tenantId, productId: input.productId, warehouseId });
    try {
      level.adjust(input.delta);
    } catch (error) {
      if (error instanceof StockInsufficientError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }

    const type = input.delta > 0 ? StockMovementType.ADJUSTMENT_IN : StockMovementType.ADJUSTMENT_OUT;

    await this.stockLevelRepository.save(level);
    await this.stockMovementRepository.save(
      StockMovement.create({
        id: randomUUID(),
        tenantId,
        productId: input.productId,
        warehouseId,
        type,
        quantity: Math.abs(input.delta),
        referenceType: 'ADJUSTMENT',
        referenceId: input.reason ?? null,
      }),
    );

    return level.toPayload();
  }

  private async resolveWarehouse(tenantId: string, warehouseId?: string) {
    if (warehouseId) {
      const warehouse = await this.warehouseRepository.findById(tenantId, warehouseId);
      if (!warehouse) {
        throw new NotFoundException('Bodega no encontrada');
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

