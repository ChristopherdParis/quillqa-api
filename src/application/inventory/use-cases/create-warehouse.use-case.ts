import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Warehouse } from '../../../domain/inventory/warehouse';
import { CreateWarehouseDto } from '../dtos/create-warehouse.dto';
import { WarehouseRepository } from '../ports/outbound/warehouse.repository';
import { WAREHOUSE_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class CreateWarehouseUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly warehouseRepository: WarehouseRepository,
  ) {}

  async execute(tenantId: string, input: CreateWarehouseDto) {
    const name = input.name?.trim();
    if (!name) {
      throw new BadRequestException('El nombre de la bodega es obligatorio');
    }

    const existingByName = await this.warehouseRepository.findByName(tenantId, name);
    if (existingByName) {
      throw new ConflictException('Ya existe una bodega con ese nombre para este tenant');
    }

    const defaultWarehouse = await this.warehouseRepository.getDefaultForTenant(tenantId);
    const shouldDefault = input.isDefault ?? (!defaultWarehouse ? true : false);

    const warehouse = Warehouse.create({
      id: randomUUID(),
      tenantId,
      name,
      isDefault: shouldDefault,
      isActive: input.isActive ?? true,
    });

    await this.warehouseRepository.save(warehouse);
    return warehouse.toPayload();
  }
}
