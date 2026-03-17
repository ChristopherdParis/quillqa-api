import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Category } from '../../../domain/inventory/category';
import { CreateCategoryDto } from '../dtos/create-category.dto';
import { CategoryRepository } from '../ports/outbound/category.repository';
import { CATEGORY_REPOSITORY } from '../inventory.tokens';

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(tenantId: string, input: CreateCategoryDto) {
    const name = input.name?.trim();
    if (!name) {
      throw new BadRequestException('El nombre de la categoría es obligatorio');
    }

    const exists = await this.categoryRepository.findByName(tenantId, name);
    if (exists) {
      throw new ConflictException('Ya existe una categoría con ese nombre para este tenant');
    }

    const category = Category.create({
      id: randomUUID(),
      tenantId,
      name,
      description: input.description ?? null,
    });

    await this.categoryRepository.save(category);
    return category.toPayload();
  }
}

