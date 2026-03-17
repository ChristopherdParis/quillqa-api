import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../ports/outbound/product.repository';
import { PRODUCT_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class GetProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(tenantId: string, id: string) {
    const product = await this.productRepository.findById(tenantId, id);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product.toPayload();
  }
}

