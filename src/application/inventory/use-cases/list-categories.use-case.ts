import { Injectable, Inject } from '@nestjs/common';
import { CategoryRepository } from '../ports/outbound/category.repository';
import { CATEGORY_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class ListCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(tenantId: string) {
    const categories = await this.categoryRepository.findAllByTenant(tenantId);
    return categories.map((category) => category.toPayload());
  }
}

