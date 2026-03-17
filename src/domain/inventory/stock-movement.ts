export enum StockMovementType {
  PURCHASE_RECEIPT = 'PURCHASE_RECEIPT',
  SALE_SHIPMENT = 'SALE_SHIPMENT',
  ADJUSTMENT_IN = 'ADJUSTMENT_IN',
  ADJUSTMENT_OUT = 'ADJUSTMENT_OUT',
  TRANSFER_OUT = 'TRANSFER_OUT',
  TRANSFER_IN = 'TRANSFER_IN',
}

export interface StockMovementPayload {
  id: string;
  tenantId: string;
  productId: string;
  warehouseId: string;
  type: StockMovementType;
  quantity: number;
  referenceType: string | null;
  referenceId: string | null;
  unitCost: number | null;
  createdAt: string;
}

export class StockMovement {
  private constructor(
    private id: string,
    private tenantId: string,
    private productId: string,
    private warehouseId: string,
    private type: StockMovementType,
    private quantity: number,
    private referenceType: string | null = null,
    private referenceId: string | null = null,
    private unitCost: number = 0,
    private createdAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    productId: string;
    warehouseId: string;
    type: StockMovementType;
    quantity: number;
    unitCost?: number | null;
    referenceType?: string | null;
    referenceId?: string | null;
  }): StockMovement {
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      throw new Error('La cantidad del movimiento debe ser un entero positivo');
    }

    return new StockMovement(
      input.id,
      input.tenantId,
      input.productId,
      input.warehouseId,
      input.type,
      input.quantity,
      input.referenceType ?? null,
      input.referenceId ?? null,
      input.unitCost ?? 0,
      new Date(),
    );
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    productId: string;
    warehouseId: string;
    type: StockMovementType;
    quantity: number;
    referenceType: string | null;
    referenceId: string | null;
    unitCost: number;
    createdAt: string;
  }): StockMovement {
    return new StockMovement(
      input.id,
      input.tenantId,
      input.productId,
      input.warehouseId,
      input.type,
      input.quantity,
      input.referenceType,
      input.referenceId,
      input.unitCost,
      new Date(input.createdAt),
    );
  }

  public getId(): string {
    return this.id;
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

  public getType(): StockMovementType {
    return this.type;
  }

  public getQuantity(): number {
    return this.quantity;
  }

  public getUnitCost(): number {
    return this.unitCost;
  }

  public getReferenceType(): string | null {
    return this.referenceType;
  }

  public getReferenceId(): string | null {
    return this.referenceId;
  }

  public isOutMovement(): boolean {
    return this.type === StockMovementType.SALE_SHIPMENT || this.type === StockMovementType.TRANSFER_OUT;
  }

  public toPayload(): StockMovementPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      productId: this.productId,
      warehouseId: this.warehouseId,
      type: this.type,
      quantity: this.quantity,
      referenceType: this.referenceType,
      referenceId: this.referenceId,
      unitCost: this.unitCost,
      createdAt: this.createdAt.toISOString(),
    };
  }
}

