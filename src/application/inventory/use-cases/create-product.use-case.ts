import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Product } from '../../../domain/inventory/product';
import { CreateProductDto } from '../dtos/create-product.dto';
import { ProductRepository } from '../ports/outbound/product.repository';
import { CategoryRepository } from '../ports/outbound/category.repository';
import { PRODUCT_REPOSITORY, CATEGORY_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(tenantId: string, input: CreateProductDto) {
    const sku = input.sku?.trim();
    const name = input.name?.trim();
    const unit = input.unit?.trim();
    const unitCost = this.normalizePrice(input.unitCost);
    const unitSale = this.normalizePrice(input.unitSale);

    if (!sku) {
      throw new BadRequestException('El SKU es obligatorio');
    }
    if (!name) {
      throw new BadRequestException('El nombre del producto es obligatorio');
    }
    if (!unit) {
      throw new BadRequestException('La unidad es obligatoria');
    }
    if (unitCost < 0) {
      throw new BadRequestException('El costo unitario no puede ser negativo');
    }
    if (unitSale < 0) {
      throw new BadRequestException('El precio de venta no puede ser negativo');
    }

    if (input.categoryId) {
      const category = await this.categoryRepository.findById(tenantId, input.categoryId);
      if (!category) {
        throw new NotFoundException('La categoría no existe para este tenant');
      }
    }

    const exists = await this.productRepository.findBySku(tenantId, sku);
    if (exists) {
      throw new ConflictException('Ya existe un producto con ese SKU para este tenant');
    }

    const product = Product.create({
      id: randomUUID(),
      tenantId,
      sku,
      name,
      unit,
      categoryId: input.categoryId,
      description: input.description,
      unitCost,
      unitSale,
      reorderPoint: input.reorderPoint,
      active: input.active ?? true,
    });

    await this.productRepository.save(product);
    return product.toPayload();
  }

  private normalizePrice(value?: number): number {
    if (value === undefined || value === null) {
      return 0;
    }

    if (!Number.isFinite(value)) {
      return -1;
    }

    return Number(value.toFixed(2));
  }
}
