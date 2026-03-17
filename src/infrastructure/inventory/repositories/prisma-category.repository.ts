import { Injectable } from '@nestjs/common';
import { Category } from '../../../domain/inventory/category';
import { CategoryRepository } from '../../../application/inventory/ports/outbound/category.repository';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PrismaCategoryRepository implements CategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(category: Category): Promise<void> {
    const data = category.toPayload();
    await this.prisma.category.upsert({
      where: { id: data.id },
      update: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
        updatedAt: new Date(data.updatedAt),
      },
      create: {
        id: data.id,
        tenantId: data.tenantId,
        name: data.name,
        description: data.description,
        isActive: data.isActive,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      },
    });
  }

  async findAllByTenant(tenantId: string): Promise<Category[]> {
    const categories = await this.prisma.category.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });

    return categories.map((category) =>
      Category.fromPersistence({
        id: category.id,
        tenantId: category.tenantId,
        name: category.name,
        description: category.description,
        isActive: category.isActive,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
      }),
    );
  }

  async findById(tenantId: string, id: string): Promise<Category | null> {
    const category = await this.prisma.category.findFirst({
      where: { id, tenantId },
    });

    if (!category) {
      return null;
    }

    return Category.fromPersistence({
      id: category.id,
      tenantId: category.tenantId,
      name: category.name,
      description: category.description,
      isActive: category.isActive,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    });
  }

  async findByName(tenantId: string, name: string): Promise<Category | null> {
    const category = await this.prisma.category.findFirst({
      where: { tenantId, name: { equals: name, mode: 'insensitive' } },
    });

    if (!category) {
      return null;
    }

    return Category.fromPersistence({
      id: category.id,
      tenantId: category.tenantId,
      name: category.name,
      description: category.description,
      isActive: category.isActive,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    });
  }
}

