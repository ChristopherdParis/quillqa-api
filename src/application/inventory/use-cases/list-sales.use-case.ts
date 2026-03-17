import { Inject, Injectable } from '@nestjs/common';
import { SALES_ORDER_REPOSITORY } from '../inventory.tokens';
import {
  SalesOrderRepository,
  SalesOrderRecord,
} from '../ports/outbound/sales-order.repository';

export interface ListSalesQuery {
  status?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class ListSalesUseCase {
  constructor(
    @Inject(SALES_ORDER_REPOSITORY)
    private readonly salesOrderRepository: SalesOrderRepository,
  ) {}

  async execute(tenantId: string, query: ListSalesQuery = {}): Promise<SalesOrderRecord[]> {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    const limit = this.resolveInteger(query.limit, 200);
    const offset = this.resolveInteger(query.offset, 0);

    return this.salesOrderRepository.findByTenant(tenantId, {
      status: query.status,
      from: Number.isNaN(from?.getTime()) ? undefined : from,
      to: Number.isNaN(to?.getTime()) ? undefined : to,
      limit,
      offset,
    });
  }

  private resolveInteger(value: number | undefined, fallback: number): number {
    if (value === undefined || !Number.isInteger(value) || value < 0) {
      return fallback;
    }
    return value;
  }
}
