import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Supplier } from '../../../domain/inventory/supplier';
import { CreateSupplierDto } from '../dtos/create-supplier.dto';
import { SupplierRepository } from '../ports/outbound/supplier.repository';
import { SUPPLIER_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class CreateSupplierUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY)
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(tenantId: string, input: CreateSupplierDto) {
    const name = input.name?.trim();
    if (!name) {
      throw new BadRequestException('El nombre del proveedor es obligatorio');
    }

    const supplier = Supplier.create({
      id: randomUUID(),
      tenantId,
      name,
      email: input.email?.trim(),
      phone: input.phone?.trim(),
    });

    await this.supplierRepository.save(supplier);
    return supplier.toPayload();
  }
}

