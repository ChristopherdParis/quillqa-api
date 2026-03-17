import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { StockLevelRepository } from '../ports/outbound/stock-level.repository';
import { STOCK_LEVEL_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class GetStockUseCase {
  constructor(
    @Inject(STOCK_LEVEL_REPOSITORY)
    private readonly stockLevelRepository: StockLevelRepository,
  ) {}

  async execute(tenantId: string, productId: string) {
    const stock = await this.stockLevelRepository.findByProduct(tenantId, productId);
    if (stock.length === 0) {
      throw new NotFoundException('No hay stock para el producto');
    }
    return stock.map((level) => level.toPayload());
  }
}

