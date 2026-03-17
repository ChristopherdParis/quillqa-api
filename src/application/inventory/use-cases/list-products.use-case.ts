import { Inject, Injectable } from '@nestjs/common';
import { ProductRepository } from '../ports/outbound/product.repository';
import { PRODUCT_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class ListProductsUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(tenantId: string) {
    const products = await this.productRepository.findAllByTenant(tenantId);
    return products.map((product) => product.toPayload());
  }
}

