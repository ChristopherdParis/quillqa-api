export class StockInsufficientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StockInsufficientError';
  }
}

export interface StockLevelPayload {
  tenantId: string;
  productId: string;
  warehouseId: string;
  quantityOnHand: number;
  reserved: number;
  lastUpdated: string;
}

export class StockLevel {
  private constructor(
    private tenantId: string,
    private productId: string,
    private warehouseId: string,
    private quantityOnHand: number = 0,
    private reserved: number = 0,
    private lastUpdated: Date = new Date(),
  ) {}

  static create(input: {
    tenantId: string;
    productId: string;
    warehouseId: string;
    quantityOnHand?: number;
    reserved?: number;
  }): StockLevel {
    return new StockLevel(
      input.tenantId,
      input.productId,
      input.warehouseId,
      input.quantityOnHand ?? 0,
      input.reserved ?? 0,
    );
  }

  static fromPersistence(input: {
    tenantId: string;
    productId: string;
    warehouseId: string;
    quantityOnHand: number;
    reserved: number;
    lastUpdated: string;
  }): StockLevel {
    return new StockLevel(
      input.tenantId,
      input.productId,
      input.warehouseId,
      input.quantityOnHand,
      input.reserved,
      new Date(input.lastUpdated),
    );
  }

  public getTenantId(): string {
    return this.tenantId;
  }

  public getProductId(): string {
    return this.productId;
  }

  public getWarehouseId(): string {
    return this.warehouseId;
  }

  public getQuantityOnHand(): number {
    return this.quantityOnHand;
  }

  public getReserved(): number {
    return this.reserved;
  }

  public getAvailable(): number {
    return this.quantityOnHand - this.reserved;
  }

  public increase(quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('La cantidad debe ser un entero positivo');
    }

    this.quantityOnHand += quantity;
    this.lastUpdated = new Date();
  }

  public decrease(quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('La cantidad debe ser un entero positivo');
    }

    if (this.getAvailable() < quantity) {
      throw new StockInsufficientError('No hay stock disponible suficiente');
    }

    this.quantityOnHand -= quantity;
    this.lastUpdated = new Date();
  }

  public adjust(delta: number): void {
    if (!Number.isInteger(delta) || delta === 0) {
      throw new Error('El ajuste debe ser un entero distinto de cero');
    }

    if (delta < 0 && this.quantityOnHand + delta < this.reserved) {
      throw new StockInsufficientError('El ajuste genera stock disponible negativo');
    }

    this.quantityOnHand += delta;
    this.lastUpdated = new Date();
  }

  public toPayload(): StockLevelPayload {
    return {
      tenantId: this.tenantId,
      productId: this.productId,
      warehouseId: this.warehouseId,
      quantityOnHand: this.quantityOnHand,
      reserved: this.reserved,
      lastUpdated: this.lastUpdated.toISOString(),
    };
  }
}

