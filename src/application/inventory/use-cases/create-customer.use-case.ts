import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Customer } from '../../../domain/inventory/customer';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { CustomerRepository } from '../ports/outbound/customer.repository';
import { CUSTOMER_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class CreateCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(tenantId: string, input: CreateCustomerDto) {
    const name = input.name?.trim();
    if (!name) {
      throw new BadRequestException('El nombre del cliente es obligatorio');
    }

    const customer = Customer.create({
      id: randomUUID(),
      tenantId,
      name,
      email: input.email?.trim(),
      phone: input.phone?.trim(),
    });

    await this.customerRepository.save(customer);
    return customer.toPayload();
  }
}

