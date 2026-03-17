import { Inject, Injectable } from '@nestjs/common';
import { STOCK_MOVEMENT_REPOSITORY } from '../inventory.tokens';
import { StockMovementRepository, StockMovementQuery } from '../ports/outbound/stock-movement.repository';

export interface ListStockMovementsQuery {
  productId?: string;
  warehouseId?: string;
  referenceType?: string;
  referenceId?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class ListStockMovementsUseCase {
  constructor(
    @Inject(STOCK_MOVEMENT_REPOSITORY)
    private readonly stockMovementRepository: StockMovementRepository,
  ) {}

  async execute(tenantId: string, query: ListStockMovementsQuery = {}) {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    const limit = this.resolveInteger(query.limit, 200);
    const offset = this.resolveInteger(query.offset, 0);

    const queryValues: StockMovementQuery = {
      productId: query.productId,
      warehouseId: query.warehouseId,
      referenceType: query.referenceType,
      referenceId: query.referenceId,
      from: Number.isNaN(from?.getTime()) ? undefined : from,
      to: Number.isNaN(to?.getTime()) ? undefined : to,
      limit,
      offset,
    };

    const movements = await this.stockMovementRepository.findByTenant(tenantId, queryValues);
    return movements.map((movement) => movement.toPayload());
  }

  private resolveInteger(value: number | undefined, fallback: number): number {
    if (value === undefined || !Number.isInteger(value) || value < 0) {
      return fallback;
    }
    return value;
  }
}
