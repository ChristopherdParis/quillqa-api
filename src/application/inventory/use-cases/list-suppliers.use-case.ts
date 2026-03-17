import { Inject, Injectable } from '@nestjs/common';
import { SupplierRepository } from '../ports/outbound/supplier.repository';
import { SUPPLIER_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class ListSuppliersUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY)
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async execute(tenantId: string) {
    const suppliers = await this.supplierRepository.findAllByTenant(tenantId);
    return suppliers.map((supplier) => supplier.toPayload());
  }
}

