import { Inject, Injectable } from '@nestjs/common';
import { CustomerRepository } from '../ports/outbound/customer.repository';
import { CUSTOMER_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class ListCustomersUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(tenantId: string) {
    const customers = await this.customerRepository.findAllByTenant(tenantId);
    return customers.map((customer) => customer.toPayload());
  }
}

