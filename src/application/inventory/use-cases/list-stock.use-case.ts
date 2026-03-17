import { Inject, Injectable } from '@nestjs/common';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { STOCK_LEVEL_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class ListStockUseCase {
  constructor(
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
  ) {}

  async execute(tenantId: string) {
    const stockLevels = await this.stockLevelRepository.findByTenant(tenantId);
    return stockLevels.map((stock) => stock.toPayload());
  }
}
