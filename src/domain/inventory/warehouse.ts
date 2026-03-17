export interface WarehousePayload {
  id: string;
  tenantId: string;
  name: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export class Warehouse {
  private constructor(
    private id: string,
    private tenantId: string,
    private name: string,
    private isDefault: boolean = false,
    private isActive: boolean = true,
    private createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    name: string;
    isDefault?: boolean;
    isActive?: boolean;
  }): Warehouse {
    return new Warehouse(
      input.id,
      input.tenantId,
      input.name.trim(),
      input.isDefault ?? false,
      input.isActive ?? true,
    );
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    name: string;
    isDefault: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }): Warehouse {
    return new Warehouse(
      input.id,
      input.tenantId,
      input.name,
      input.isDefault,
      input.isActive,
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

  public getIsDefault(): boolean {
    return this.isDefault;
  }

  public getIsActive(): boolean {
    return this.isActive;
  }

  public markDefault(): void {
    this.isDefault = true;
    this.updatedAt = new Date();
  }

  public toPayload(): WarehousePayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      name: this.name,
      isDefault: this.isDefault,
      isActive: this.isActive,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}

