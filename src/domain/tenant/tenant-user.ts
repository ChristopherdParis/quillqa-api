export enum TenantUserRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  STAFF = 'staff',
}

export interface TenantUserPayload {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  role: TenantUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export class TenantUser {
  private constructor(
    private id: string,
    private tenantId: string,
    private fullName: string,
    private email: string,
    private role: TenantUserRole,
    private isActive: boolean = true,
    private createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {}

  static create(input: {
    id: string;
    tenantId: string;
    fullName: string;
    email: string;
    role?: TenantUserRole;
    isActive?: boolean;
  }): TenantUser {
    return new TenantUser(
      input.id,
      input.tenantId,
      input.fullName.trim(),
      input.email.trim().toLowerCase(),
      input.role ?? TenantUserRole.STAFF,
      input.isActive ?? true,
    );
  }

  static fromPersistence(input: TenantUserPayload): TenantUser {
    return new TenantUser(
      input.id,
      input.tenantId,
      input.fullName,
      input.email,
      input.role,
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

  public getEmail(): string {
    return this.email;
  }

  public toPayload(): TenantUserPayload {
    return {
      id: this.id,
      tenantId: this.tenantId,
      fullName: this.fullName,
      email: this.email,
      role: this.role,
      isActive: this.isActive,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
