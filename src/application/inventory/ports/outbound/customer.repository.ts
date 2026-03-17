import { Customer } from '../../../../domain/inventory/customer';

export interface CustomerRepository {
  save(customer: Customer): Promise<void>;
  findAllByTenant(tenantId: string): Promise<Customer[]>;
  findById(tenantId: string, id: string): Promise<Customer | null>;
}

