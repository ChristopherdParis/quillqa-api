import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../ports/outbound/product.repository';
import { PRODUCT_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class DeleteProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(tenantId: string, productId: string) {
    const product = await this.productRepository.findById(tenantId, productId);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    await this.productRepository.deleteById(tenantId, productId);
  }
}
