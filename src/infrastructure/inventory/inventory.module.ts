import { Module } from '@nestjs/common';
import { InventoryController } from './controllers/inventory.controller';
import { INVENTORY_REPOSITORY_PROVIDERS } from './inventory.providers';
import { CreateCategoryUseCase } from '../../application/inventory/use-cases/create-category.use-case';
import { ListCategoriesUseCase } from '../../application/inventory/use-cases/list-categories.use-case';
import { CreateProductUseCase } from '../../application/inventory/use-cases/create-product.use-case';
import { ListProductsUseCase } from '../../application/inventory/use-cases/list-products.use-case';
import { GetProductUseCase } from '../../application/inventory/use-cases/get-product.use-case';
import { UpdateProductUseCase } from '../../application/inventory/use-cases/update-product.use-case';
import { DeleteProductUseCase } from '../../application/inventory/use-cases/delete-product.use-case';
import { CreateWarehouseUseCase } from '../../application/inventory/use-cases/create-warehouse.use-case';
import { ListWarehousesUseCase } from '../../application/inventory/use-cases/list-warehouses.use-case';
import { CreateSupplierUseCase } from '../../application/inventory/use-cases/create-supplier.use-case';
import { ListSuppliersUseCase } from '../../application/inventory/use-cases/list-suppliers.use-case';
import { CreateCustomerUseCase } from '../../application/inventory/use-cases/create-customer.use-case';
import { ListCustomersUseCase } from '../../application/inventory/use-cases/list-customers.use-case';
import { ListStockUseCase } from '../../application/inventory/use-cases/list-stock.use-case';
import { GetStockUseCase } from '../../application/inventory/use-cases/get-stock.use-case';
import { ReceivePurchaseUseCase } from '../../application/inventory/use-cases/receive-purchase.use-case';
import { ShipSaleUseCase } from '../../application/inventory/use-cases/ship-sale.use-case';
import { AdjustStockUseCase } from '../../application/inventory/use-cases/adjust-stock.use-case';
import { TransferStockUseCase } from '../../application/inventory/use-cases/transfer-stock.use-case';
import { ListSalesUseCase } from '../../application/inventory/use-cases/list-sales.use-case';
import { GetSaleUseCase } from '../../application/inventory/use-cases/get-sale.use-case';
import { CancelSaleUseCase } from '../../application/inventory/use-cases/cancel-sale.use-case';
import { ListStockMovementsUseCase } from '../../application/inventory/use-cases/list-stock-movements.use-case';

@Module({
  controllers: [InventoryController],
  providers: [
    ...INVENTORY_REPOSITORY_PROVIDERS,
    CreateCategoryUseCase,
    ListCategoriesUseCase,
    CreateProductUseCase,
    ListProductsUseCase,
    GetProductUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
    CreateWarehouseUseCase,
    ListWarehousesUseCase,
    CreateSupplierUseCase,
    ListSuppliersUseCase,
    CreateCustomerUseCase,
    ListCustomersUseCase,
    ListStockUseCase,
    GetStockUseCase,
    ReceivePurchaseUseCase,
    ShipSaleUseCase,
    AdjustStockUseCase,
    TransferStockUseCase,
    ListSalesUseCase,
    GetSaleUseCase,
    CancelSaleUseCase,
    ListStockMovementsUseCase,
  ],
})
export class InventoryModule {}
