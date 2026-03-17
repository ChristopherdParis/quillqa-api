export interface CategoryPayload {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export class Category {
  private constructor(
    private id: string,
    private tenantId: string,
    private name: string,
    private description: string | null,
    private isActive: boolean = true,
    private createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {}

  static create(input: { id: string; tenantId: string; name: string; description?: string | null }) {
    return new Category(input.id, input.tenantId, input.name.trim(), input.description ?? null);
  }

  static fromPersistence(input: {
    id: string;
    tenantId: string;
    name: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }): Category {
    return new Category(
      input.id,
      input.tenantId,
      input.name,
      input.description,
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

  public getDescription(): string | null {
    return this.description;
  }

  public getIsActive(): boolean {
    return this.isActive;
  }

  public getCreatedAt(): Date {
    return this.createdAt;
  }

  public getUpdatedAt(): Date {
    return this.updatedAt;
  }

  public toPayload(): CategoryPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      name: this.name,
      description: this.description,
      isActive: this.isActive,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}

