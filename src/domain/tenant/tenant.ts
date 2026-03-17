export enum TenantPlan {
  STARTER = 'starter',
  TEAM = 'team',
  BUSINESS = 'business',
}

export enum TenantStatus {
  TRIAL = 'trial',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

export interface TenantInput {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly plan: TenantPlan;
  readonly ownerEmail: string;
  readonly status: TenantStatus;
}

export interface TenantPayload {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly plan: TenantPlan;
  readonly ownerEmail: string;
  readonly status: TenantStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export class Tenant {
  constructor(
    private id: string,
    private name: string,
    private slug: string,
    private plan: TenantPlan,
    private ownerEmail: string,
    private status: TenantStatus = TenantStatus.TRIAL,
    private createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {}

  static create(input: Omit<TenantInput, 'status' | 'createdAt' | 'updatedAt'>): Tenant {
    return new Tenant(input.id, input.name, input.slug, input.plan, input.ownerEmail, TenantStatus.TRIAL);
  }

  static fromPersistence(input: TenantInput & { createdAt: string; updatedAt: string }): Tenant {
    return new Tenant(
      input.id,
      input.name,
      input.slug,
      input.plan,
      input.ownerEmail,
      input.status,
      new Date(input.createdAt),
      new Date(input.updatedAt),
    );
  }

  public getId(): string {
    return this.id;
  }

  public getName(): string {
    return this.name;
  }

  public getSlug(): string {
    return this.slug;
  }

  public getPlan(): TenantPlan {
    return this.plan;
  }

  public getOwnerEmail(): string {
    return this.ownerEmail;
  }

  public getStatus(): TenantStatus {
    return this.status;
  }

  public isActive(): boolean {
    return this.status !== TenantStatus.SUSPENDED;
  }

  public changePlan(plan: TenantPlan): void {
    this.plan = plan;
    this.updatedAt = new Date();
  }

  public suspend(): void {
    this.status = TenantStatus.SUSPENDED;
    this.updatedAt = new Date();
  }

  public activate(): void {
    this.status = TenantStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  public toPayload(): TenantPayload {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      plan: this.plan,
      ownerEmail: this.ownerEmail,
      status: this.status,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }

  public toRepositoryInput(): {
    id: string;
    name: string;
    slug: string;
    plan: TenantPlan;
    ownerEmail: string;
    status: TenantStatus;
    createdAt: string;
    updatedAt: string;
  } {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      plan: this.plan,
      ownerEmail: this.ownerEmail,
      status: this.status,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
