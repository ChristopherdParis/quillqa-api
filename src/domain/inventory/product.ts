export interface ProductPayload {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  unit: string;
  unitCost: number;
  unitSale: number;
  reorderPoint: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export class Product {
  private constructor(
    private id: string,
    private tenantId: string,
    private sku: string,
    private name: string,
    private description: string | null,
    private categoryId: string | null,
    private unit: string,
    private unitCost: number,
    private unitSale: number,
    private reorderPoint: number,
    private active: boolean,
    private createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    sku: string;
    name: string;
    unit: string;
    categoryId?: string | null;
    description?: string | null;
    unitCost?: number;
    unitSale?: number;
    reorderPoint?: number;
    active?: boolean;
  }): Product {
    return new Product(
      input.id,
      input.tenantId,
      input.sku.trim(),
      input.name.trim(),
      input.description ?? null,
      input.categoryId ?? null,
      input.unit.trim(),
      input.unitCost ?? 0,
      input.unitSale ?? 0,
      input.reorderPoint ?? 0,
      input.active ?? true,
    );
  }

  update(input: {
    sku?: string;
    name?: string;
    categoryId?: string | null;
    description?: string | null;
    unit?: string;
    unitCost?: number;
    unitSale?: number;
    reorderPoint?: number;
    active?: boolean;
  }): Product {
    return new Product(
      this.id,
      this.tenantId,
      input.sku?.trim() || this.sku,
      input.name?.trim() || this.name,
      input.description ?? this.description,
      input.categoryId !== undefined ? input.categoryId : this.categoryId,
      input.unit?.trim() || this.unit,
      input.unitCost ?? this.unitCost,
      input.unitSale ?? this.unitSale,
      input.reorderPoint ?? this.reorderPoint,
      input.active ?? this.active,
      this.createdAt,
      new Date(),
    );
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    sku: string;
    name: string;
    description: string | null;
    categoryId: string | null;
    unit: string;
    unitCost: number;
    unitSale: number;
    reorderPoint: number;
    active: boolean;
    createdAt: string;
    updatedAt: string;
  }): Product {
    return new Product(
      input.id,
      input.tenantId,
      input.sku,
      input.name,
      input.description,
      input.categoryId,
      input.unit,
      input.unitCost,
      input.unitSale,
      input.reorderPoint,
      input.active,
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

  public getSku(): string {
    return this.sku;
  }

  public getName(): string {
    return this.name;
  }

  public getDescription(): string | null {
    return this.description;
  }

  public getCategoryId(): string | null {
    return this.categoryId;
  }

  public getUnit(): string {
    return this.unit;
  }

  public getUnitCost(): number {
    return this.unitCost;
  }

  public getUnitSale(): number {
    return this.unitSale;
  }

  public getReorderPoint(): number {
    return this.reorderPoint;
  }

  public getActive(): boolean {
    return this.active;
  }

  public toPayload(): ProductPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      sku: this.sku,
      name: this.name,
      description: this.description,
      categoryId: this.categoryId,
      unit: this.unit,
      unitCost: this.unitCost,
      unitSale: this.unitSale,
      reorderPoint: this.reorderPoint,
      active: this.active,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
