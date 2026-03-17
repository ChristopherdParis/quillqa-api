import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { SALES_ORDER_REPOSITORY } from '../inventory.tokens';
import { SalesOrderRepository, SalesOrderRecord } from '../ports/outbound/sales-order.repository';

@Injectable()
export class GetSaleUseCase {
  constructor(
    @Inject(SALES_ORDER_REPOSITORY)
    private readonly salesOrderRepository: SalesOrderRepository,
  ) {}

  async execute(tenantId: string, saleId: string): Promise<SalesOrderRecord> {
    const sale = await this.salesOrderRepository.findByIdWithLines(tenantId, saleId);
    if (!sale) {
      throw new NotFoundException('Venta no encontrada');
    }
    return sale;
  }
}

