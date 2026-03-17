export interface SupplierPayload {
  id: string;
  tenantId: string;
  name: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export class Supplier {
  private constructor(
    private id: string,
    private tenantId: string,
    private name: string,
    private email: string | null,
    private phone: string | null,
    private createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    name: string;
    email?: string | null;
    phone?: string | null;
  }): Supplier {
    return new Supplier(
      input.id,
      input.tenantId,
      input.name.trim(),
      input.email ?? null,
      input.phone ?? null,
    );
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    name: string;
    email: string | null;
    phone: string | null;
    createdAt: string;
    updatedAt: string;
  }): Supplier {
    return new Supplier(
      input.id,
      input.tenantId,
      input.name,
      input.email,
      input.phone,
      new Date(input.createdAt),
      new Date(input.updatedAt),
    );
  }

  public getId(): string {
    return this.id;
  }

  public getTenantId(): string {
    return this.tenantId;
  }

  public getName(): string {
    return this.name;
  }

  public getEmail(): string | null {
    return this.email;
  }

  public getPhone(): string | null {
    return this.phone;
  }

  public toPayload(): SupplierPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      name: this.name,
      email: this.email,
      phone: this.phone,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}

