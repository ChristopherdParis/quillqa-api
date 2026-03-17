export enum SalesOrderStatus {
  OPEN = 'OPEN',
  SHIPPED = 'SHIPPED',
  CANCELLED = 'CANCELLED',
}

export interface SalesOrderLinePayload {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface SalesOrderPayload {
  id: string;
  tenantId: string;
  customerId: string | null;
  warehouseId: string;
  status: SalesOrderStatus;
  createdAt: string;
  lines: SalesOrderLinePayload[];
}

export class SalesOrderLine {
  private constructor(
    private id: string,
    private productId: string,
    private quantity: number,
    private unitPrice: number,
  ) {}

  static create(input: { id: string; productId: string; quantity: number; unitPrice?: number }) {
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      throw new Error('La cantidad de la línea debe ser mayor a cero');
    }
    if (!Number.isFinite(input.unitPrice ?? 0) || (input.unitPrice ?? 0) < 0) {
      throw new Error('El precio unitario de la línea no es válido');
    }
    return new SalesOrderLine(
      input.id,
      input.productId,
      input.quantity,
      Number((input.unitPrice ?? 0).toFixed(2)),
    );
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

  public getUnitPrice(): number {
    return this.unitPrice;
  }

  public toPayload(): SalesOrderLinePayload {
    return {
      id: this.id,
      productId: this.productId,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
    };
  }
}

export class SalesOrder {
  private readonly lines: SalesOrderLine[] = [];

  private constructor(
    private id: string,
    private tenantId: string,
    private customerId: string | null,
    private warehouseId: string,
    private status: SalesOrderStatus = SalesOrderStatus.OPEN,
    private createdAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    customerId: string | null;
    warehouseId: string;
    lines: SalesOrderLine[];
  }): SalesOrder {
    const order = new SalesOrder(input.id, input.tenantId, input.customerId, input.warehouseId);
    input.lines.forEach((line) => order.addLine(line));
    if (order.getLines().length === 0) {
      throw new Error('La orden de venta debe tener al menos una línea');
    }
    return order;
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    customerId: string | null;
    warehouseId: string;
    status: SalesOrderStatus;
    createdAt: string;
  }): SalesOrder {
    return new SalesOrder(
      input.id,
      input.tenantId,
      input.customerId,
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

  public getCustomerId(): string | null {
    return this.customerId;
  }

  public getWarehouseId(): string {
    return this.warehouseId;
  }

  public getStatus(): SalesOrderStatus {
    return this.status;
  }

  public addLine(line: SalesOrderLine): void {
    this.lines.push(line);
  }

  public getLines(): SalesOrderLine[] {
    return this.lines;
  }

  public markShipped(): void {
    this.status = SalesOrderStatus.SHIPPED;
  }

  public markCancelled(): void {
    this.status = SalesOrderStatus.CANCELLED;
  }

  public toPayload(): SalesOrderPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      customerId: this.customerId,
      warehouseId: this.warehouseId,
      status: this.status,
      createdAt: this.createdAt.toISOString(),
      lines: this.lines.map((line) => line.toPayload()),
    };
  }
}
