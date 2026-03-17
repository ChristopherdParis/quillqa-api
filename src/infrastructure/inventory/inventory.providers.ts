import { CATEGORY_REPOSITORY, PRODUCT_REPOSITORY, WAREHOUSE_REPOSITORY, STOCK_LEVEL_REPOSITORY, STOCK_MOVEMENT_REPOSITORY, PURCHASE_ORDER_REPOSITORY, SALES_ORDER_REPOSITORY, SUPPLIER_REPOSITORY, CUSTOMER_REPOSITORY } from '../../application/inventory/inventory.tokens';
import { PrismaCategoryRepository } from './repositories/prisma-category.repository';
import { PrismaProductRepository } from './repositories/prisma-product.repository';
import { PrismaWarehouseRepository } from './repositories/prisma-warehouse.repository';
import { PrismaStockLevelRepository } from './repositories/prisma-stock-level.repository';
import { PrismaStockMovementRepository } from './repositories/prisma-stock-movement.repository';
import { PrismaPurchaseOrderRepository } from './repositories/prisma-purchase-order.repository';
import { PrismaSalesOrderRepository } from './repositories/prisma-sales-order.repository';
import { PrismaSupplierRepository } from './repositories/prisma-supplier.repository';
import { PrismaCustomerRepository } from './repositories/prisma-customer.repository';

export const INVENTORY_REPOSITORY_PROVIDERS = [
  { provide: CATEGORY_REPOSITORY, useClass: PrismaCategoryRepository },
  { provide: PRODUCT_REPOSITORY, useClass: PrismaProductRepository },
  { provide: WAREHOUSE_REPOSITORY, useClass: PrismaWarehouseRepository },
  { provide: STOCK_LEVEL_REPOSITORY, useClass: PrismaStockLevelRepository },
  { provide: STOCK_MOVEMENT_REPOSITORY, useClass: PrismaStockMovementRepository },
  { provide: PURCHASE_ORDER_REPOSITORY, useClass: PrismaPurchaseOrderRepository },
  { provide: SALES_ORDER_REPOSITORY, useClass: PrismaSalesOrderRepository },
  { provide: SUPPLIER_REPOSITORY, useClass: PrismaSupplierRepository },
  { provide: CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
];

