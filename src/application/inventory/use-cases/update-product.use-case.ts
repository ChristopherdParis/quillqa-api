import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Product } from '../../../domain/inventory/product';
import { UpdateProductDto } from '../dtos/update-product.dto';
import { ProductRepository } from '../ports/outbound/product.repository';
import { CategoryRepository } from '../ports/outbound/category.repository';
import { CATEGORY_REPOSITORY, PRODUCT_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class UpdateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(tenantId: string, productId: string, input: UpdateProductDto) {
    const currentProduct = await this.productRepository.findById(tenantId, productId);
    if (!currentProduct) {
      throw new NotFoundException('Producto no encontrado');
    }

    if (Object.keys(input).length === 0) {
      throw new BadRequestException('No hay campos para actualizar');
    }

    const sku = input.sku?.trim();
    const name = input.name?.trim();
    const unit = input.unit?.trim();
    const categoryId = input.categoryId;
    const unitCost = input.unitCost !== undefined ? this.normalizePrice(input.unitCost) : undefined;
    const unitSale = input.unitSale !== undefined ? this.normalizePrice(input.unitSale) : undefined;
    const reorderPoint = input.reorderPoint;
    const active = input.active;
    const description = input.description == null ? null : input.description.trim() || null;

    if (sku !== undefined && !sku) {
      throw new BadRequestException('El SKU es obligatorio');
    }

    if (name !== undefined && !name) {
      throw new BadRequestException('El nombre del producto es obligatorio');
    }

    if (unit !== undefined && !unit) {
      throw new BadRequestException('La unidad es obligatoria');
    }
    if (unitCost !== undefined && unitCost < 0) {
      throw new BadRequestException('El costo unitario no puede ser negativo');
    }
    if (unitSale !== undefined && unitSale < 0) {
      throw new BadRequestException('El precio de venta no puede ser negativo');
    }

    if (reorderPoint !== undefined && reorderPoint < 0) {
      throw new BadRequestException('El stock minimo no puede ser negativo');
    }

    if (categoryId !== undefined && categoryId !== null && categoryId.trim() === '') {
      throw new BadRequestException('La categoria no es valida');
    }

    if (sku) {
      const existing = await this.productRepository.findBySku(tenantId, sku);
      if (existing && existing.getId() !== productId) {
        throw new ConflictException('Ya existe un producto con ese SKU para este tenant');
      }
    }

    if (categoryId !== undefined && categoryId !== null) {
      const category = await this.categoryRepository.findById(tenantId, categoryId);
      if (!category) {
        throw new NotFoundException('La categoria no existe para este tenant');
      }
    }

    const normalizedCategoryId = categoryId === '' ? null : categoryId;

    const updatedProduct = currentProduct.update({
      sku,
      name,
      unit,
      categoryId: normalizedCategoryId,
      description,
      reorderPoint,
      unitCost,
      unitSale,
      active,
    });

    await this.productRepository.save(updatedProduct);
    return updatedProduct.toPayload();
  }

  private normalizePrice(value: number): number {
    if (!Number.isFinite(value)) {
      return -1;
    }

    return Number(value.toFixed(2));
  }
}
