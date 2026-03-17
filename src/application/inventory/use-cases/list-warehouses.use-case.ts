import { Inject, Injectable } from '@nestjs/common';
import { WarehouseRepository } from '../ports/outbound/warehouse.repository';
import { WAREHOUSE_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class ListWarehousesUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly warehouseRepository: WarehouseRepository,
  ) {}

  async execute(tenantId: string) {
    const warehouses = await this.warehouseRepository.findAllByTenant(tenantId);
    return warehouses.map((warehouse) => warehouse.toPayload());
  }
}

