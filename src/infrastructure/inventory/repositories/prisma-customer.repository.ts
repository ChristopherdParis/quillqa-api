import { Injectable } from '@nestjs/common';
import { Customer } from '../../../domain/inventory/customer';
import { CustomerRepository } from '../../../application/inventory/ports/outbound/customer.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaCustomerRepository implements CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(customer: Customer): Promise<void> {
    const data = customer.toPayload();
    await this.prisma.customer.upsert({
      where: { id: data.id },
      update: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        updatedAt: new Date(data.updatedAt),
      },
      create: {
        id: data.id,
        tenantId: data.tenantId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
  }

  async findAllByTenant(tenantId: string): Promise<Customer[]> {
    const customers = await this.prisma.customer.findMany({ where: { tenantId } });
    return customers.map((customer) =>
      Customer.fromPersistence({
        id: customer.id,
        tenantId: customer.tenantId,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.createdAt.toISOString(),
        updatedAt: customer.updatedAt.toISOString(),
      }),
    );
  }

  async findById(tenantId: string, id: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findFirst({ where: { id, tenantId } });
    if (!customer) {
      return null;
    }

    return Customer.fromPersistence({
      id: customer.id,
      tenantId: customer.tenantId,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      createdAt: customer.createdAt.toISOString(),
      updatedAt: customer.updatedAt.toISOString(),
    });
  }
}

