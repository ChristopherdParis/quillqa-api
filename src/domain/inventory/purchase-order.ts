export enum PurchaseOrderStatus {
  OPEN = 'OPEN',
  RECEIVED = 'RECEIVED',
  CANCELLED = 'CANCELLED',
}

export interface PurchaseOrderLinePayload {
  id: string;
  productId: string;
  quantity: number;
  unitCost: number;
}

export interface PurchaseOrderPayload {
  id: string;
  tenantId: string;
  supplierId: string | null;
  warehouseId: string;
  status: PurchaseOrderStatus;
  createdAt: string;
  lines: PurchaseOrderLinePayload[];
}

export class PurchaseOrderLine {
  private constructor(
    private id: string,
    private productId: string,
    private quantity: number,
    private unitCost: number,
  ) {}

  static create(input: { id: string; productId: string; quantity: number; unitCost: number }) {
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      throw new Error('La cantidad de la línea debe ser mayor a cero');
    }

    if (input.unitCost < 0) {
      throw new Error('El costo unitario no puede ser negativo');
    }

    return new PurchaseOrderLine(input.id, input.productId, input.quantity, input.unitCost);
  }

  public getId(): string {
    return this.id;
  }

  public getProductId(): string {
    return this.productId;
  }

  public getQuantity(): number {
    return this.quantity;
  }

  public getUnitCost(): number {
    return this.unitCost;
  }

  public toPayload(): PurchaseOrderLinePayload {
    return {
      id: this.id,
      productId: this.productId,
      quantity: this.quantity,
      unitCost: this.unitCost,
    };
  }
}

export class PurchaseOrder {
  private readonly lines: PurchaseOrderLine[] = [];

  private constructor(
    private id: string,
    private tenantId: string,
    private supplierId: string | null,
    private warehouseId: string,
    private status: PurchaseOrderStatus = PurchaseOrderStatus.OPEN,
    private createdAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    supplierId: string | null;
    warehouseId: string;
    lines: PurchaseOrderLine[];
  }): PurchaseOrder {
    const order = new PurchaseOrder(input.id, input.tenantId, input.supplierId, input.warehouseId);
    input.lines.forEach((line) => order.addLine(line));
    if (order.getLines().length === 0) {
      throw new Error('La orden de compra debe tener al menos una línea');
    }
    return order;
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    supplierId: string | null;
    warehouseId: string;
    status: PurchaseOrderStatus;
    createdAt: string;
  }): PurchaseOrder {
    return new PurchaseOrder(
      input.id,
      input.tenantId,
      input.supplierId,
      input.warehouseId,
      input.status,
      new Date(input.createdAt),
    );
  }

  public getId(): string {
    return this.id;
  }

  public getTenantId(): string {
    return this.tenantId;
  }

  public getSupplierId(): string | null {
    return this.supplierId;
  }

  public getWarehouseId(): string {
    return this.warehouseId;
  }

  public getStatus(): PurchaseOrderStatus {
    return this.status;
  }

  public addLine(line: PurchaseOrderLine): void {
    this.lines.push(line);
  }

  public getLines(): PurchaseOrderLine[] {
    return this.lines;
  }

  public markReceived(): void {
    this.status = PurchaseOrderStatus.RECEIVED;
  }

  public toPayload(): PurchaseOrderPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      supplierId: this.supplierId,
      warehouseId: this.warehouseId,
      status: this.status,
      createdAt: this.createdAt.toISOString(),
      lines: this.lines.map((line) => line.toPayload()),
    };
  }
}

