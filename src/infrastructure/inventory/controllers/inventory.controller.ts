import {
  Body,
  Controller,
  Get,
  Patch,
  Param,
  Delete,
  Post,
  Query,
} from '@nestjs/common';
import { CreateCategoryUseCase } from '../../../application/inventory/use-cases/create-category.use-case';
import { ListCategoriesUseCase } from '../../../application/inventory/use-cases/list-categories.use-case';
import { CreateProductUseCase } from '../../../application/inventory/use-cases/create-product.use-case';
import { ListProductsUseCase } from '../../../application/inventory/use-cases/list-products.use-case';
import { GetProductUseCase } from '../../../application/inventory/use-cases/get-product.use-case';
import { UpdateProductUseCase } from '../../../application/inventory/use-cases/update-product.use-case';
import { DeleteProductUseCase } from '../../../application/inventory/use-cases/delete-product.use-case';
import { CreateWarehouseUseCase } from '../../../application/inventory/use-cases/create-warehouse.use-case';
import { ListWarehousesUseCase } from '../../../application/inventory/use-cases/list-warehouses.use-case';
import { CreateSupplierUseCase } from '../../../application/inventory/use-cases/create-supplier.use-case';
import { ListSuppliersUseCase } from '../../../application/inventory/use-cases/list-suppliers.use-case';
import { CreateCustomerUseCase } from '../../../application/inventory/use-cases/create-customer.use-case';
import { ListCustomersUseCase } from '../../../application/inventory/use-cases/list-customers.use-case';
import { ListStockUseCase } from '../../../application/inventory/use-cases/list-stock.use-case';
import { GetStockUseCase } from '../../../application/inventory/use-cases/get-stock.use-case';
import { ReceivePurchaseUseCase } from '../../../application/inventory/use-cases/receive-purchase.use-case';
import { ShipSaleUseCase } from '../../../application/inventory/use-cases/ship-sale.use-case';
import { AdjustStockUseCase } from '../../../application/inventory/use-cases/adjust-stock.use-case';
import { TransferStockUseCase } from '../../../application/inventory/use-cases/transfer-stock.use-case';
import { ListSalesUseCase } from '../../../application/inventory/use-cases/list-sales.use-case';
import { GetSaleUseCase } from '../../../application/inventory/use-cases/get-sale.use-case';
import { CancelSaleUseCase } from '../../../application/inventory/use-cases/cancel-sale.use-case';
import { ListStockMovementsUseCase } from '../../../application/inventory/use-cases/list-stock-movements.use-case';
import { CreateCategoryDto } from '../../../application/inventory/dtos/create-category.dto';
import { CreateProductDto } from '../../../application/inventory/dtos/create-product.dto';
import { UpdateProductDto } from '../../../application/inventory/dtos/update-product.dto';
import { CreateWarehouseDto } from '../../../application/inventory/dtos/create-warehouse.dto';
import { CreateSupplierDto } from '../../../application/inventory/dtos/create-supplier.dto';
import { CreateCustomerDto } from '../../../application/inventory/dtos/create-customer.dto';
import { ReceivePurchaseDto } from '../../../application/inventory/dtos/receive-purchase.dto';
import { ShipSaleDto } from '../../../application/inventory/dtos/ship-sale.dto';
import { AdjustStockDto } from '../../../application/inventory/dtos/adjust-stock.dto';
import { TransferStockDto } from '../../../application/inventory/dtos/transfer-stock.dto';

interface TenantParams {
  tenantId: string;
}

interface ProductStockParams {
  tenantId: string;
  productId: string;
}

interface SaleParams extends TenantParams {
  saleId: string;
}

interface SaleQuery {
  status?: string;
  from?: string;
  to?: string;
  limit?: string;
  offset?: string;
}

interface MovementQuery {
  productId?: string;
  warehouseId?: string;
  referenceType?: string;
  referenceId?: string;
  from?: string;
  to?: string;
  limit?: string;
  offset?: string;
}

interface CancelSaleBody {
  reason?: string;
}

@Controller('tenants')
export class InventoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly listCategoriesUseCase: ListCategoriesUseCase,
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly listProductsUseCase: ListProductsUseCase,
    private readonly getProductUseCase: GetProductUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
    private readonly createWarehouseUseCase: CreateWarehouseUseCase,
    private readonly listWarehousesUseCase: ListWarehousesUseCase,
    private readonly createSupplierUseCase: CreateSupplierUseCase,
    private readonly listSuppliersUseCase: ListSuppliersUseCase,
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly listCustomersUseCase: ListCustomersUseCase,
    private readonly listStockUseCase: ListStockUseCase,
    private readonly getStockUseCase: GetStockUseCase,
    private readonly receivePurchaseUseCase: ReceivePurchaseUseCase,
    private readonly shipSaleUseCase: ShipSaleUseCase,
    private readonly adjustStockUseCase: AdjustStockUseCase,
    private readonly transferStockUseCase: TransferStockUseCase,
    private readonly listSalesUseCase: ListSalesUseCase,
    private readonly getSaleUseCase: GetSaleUseCase,
    private readonly cancelSaleUseCase: CancelSaleUseCase,
    private readonly listStockMovementsUseCase: ListStockMovementsUseCase,
  ) {}

  @Post(':tenantId/categories')
  createCategory(@Param() params: TenantParams, @Body() body: CreateCategoryDto) {
    return this.createCategoryUseCase.execute(params.tenantId, body);
  }

  @Get(':tenantId/categories')
  listCategories(@Param() params: TenantParams) {
    return this.listCategoriesUseCase.execute(params.tenantId);
  }

  @Post(':tenantId/products')
  createProduct(@Param() params: TenantParams, @Body() body: CreateProductDto) {
    return this.createProductUseCase.execute(params.tenantId, body);
  }

  @Get(':tenantId/products')
  listProducts(@Param() params: TenantParams) {
    return this.listProductsUseCase.execute(params.tenantId);
  }

  @Get(':tenantId/products/:productId')
  getProduct(@Param() params: { tenantId: string; productId: string }) {
    return this.getProductUseCase.execute(params.tenantId, params.productId);
  }

  @Patch(':tenantId/products/:productId')
  updateProduct(@Param() params: { tenantId: string; productId: string }, @Body() body: UpdateProductDto) {
    return this.updateProductUseCase.execute(params.tenantId, params.productId, body);
  }

  @Delete(':tenantId/products/:productId')
  deleteProduct(@Param() params: { tenantId: string; productId: string }) {
    return this.deleteProductUseCase.execute(params.tenantId, params.productId);
  }

  @Post(':tenantId/warehouses')
  createWarehouse(@Param() params: TenantParams, @Body() body: CreateWarehouseDto) {
    return this.createWarehouseUseCase.execute(params.tenantId, body);
  }

  @Get(':tenantId/warehouses')
  listWarehouses(@Param() params: TenantParams) {
    return this.listWarehousesUseCase.execute(params.tenantId);
  }

  @Post(':tenantId/suppliers')
  createSupplier(@Param() params: TenantParams, @Body() body: CreateSupplierDto) {
    return this.createSupplierUseCase.execute(params.tenantId, body);
  }

  @Get(':tenantId/suppliers')
  listSuppliers(@Param() params: TenantParams) {
    return this.listSuppliersUseCase.execute(params.tenantId);
  }

  @Post(':tenantId/customers')
  createCustomer(@Param() params: TenantParams, @Body() body: CreateCustomerDto) {
    return this.createCustomerUseCase.execute(params.tenantId, body);
  }

  @Get(':tenantId/customers')
  listCustomers(@Param() params: TenantParams) {
    return this.listCustomersUseCase.execute(params.tenantId);
  }

  @Get(':tenantId/sales')
  listSales(@Param() params: TenantParams, @Query() query: SaleQuery) {
    return this.listSalesUseCase.execute(params.tenantId, {
      status: query.status,
      from: query.from,
      to: query.to,
      limit: this.parseNumber(query.limit, 200),
      offset: this.parseNumber(query.offset, 0),
    });
  }

  @Get(':tenantId/sales/:saleId')
  getSale(@Param() params: SaleParams) {
    return this.getSaleUseCase.execute(params.tenantId, params.saleId);
  }

  @Get(':tenantId/sales/:saleId/lines')
  getSaleLines(@Param() params: SaleParams) {
    return this.getSaleUseCase.execute(params.tenantId, params.saleId).then((sale) => sale.lines);
  }

  @Patch(':tenantId/sales/:saleId/cancel')
  cancelSale(@Param() params: SaleParams, @Body() body: CancelSaleBody) {
    return this.cancelSaleUseCase.execute(params.tenantId, params.saleId, body?.reason);
  }

  @Get(':tenantId/stock/movements')
  listStockMovements(@Param() params: TenantParams, @Query() query: MovementQuery) {
    return this.listStockMovementsUseCase.execute(params.tenantId, {
      productId: query.productId,
      warehouseId: query.warehouseId,
      referenceType: query.referenceType,
      referenceId: query.referenceId,
      from: query.from,
      to: query.to,
      limit: this.parseNumber(query.limit, 200),
      offset: this.parseNumber(query.offset, 0),
    });
  }

  @Get(':tenantId/stock')
  listStock(@Param() params: TenantParams) {
    return this.listStockUseCase.execute(params.tenantId);
  }

  @Get(':tenantId/stock/:productId')
  getStock(@Param() params: ProductStockParams) {
    return this.getStockUseCase.execute(params.tenantId, params.productId);
  }

  @Post(':tenantId/stock/receive')
  receive(@Param() params: TenantParams, @Body() body: ReceivePurchaseDto) {
    return this.receivePurchaseUseCase.execute(params.tenantId, body);
  }

  @Post(':tenantId/stock/ship')
  ship(@Param() params: TenantParams, @Body() body: ShipSaleDto) {
    return this.shipSaleUseCase.execute(params.tenantId, body);
  }

  @Patch(':tenantId/stock/adjust')
  adjust(@Param() params: TenantParams, @Body() body: AdjustStockDto) {
    return this.adjustStockUseCase.execute(params.tenantId, body);
  }

  @Post(':tenantId/stock/transfer')
  transfer(@Param() params: TenantParams, @Body() body: TransferStockDto) {
    return this.transferStockUseCase.execute(params.tenantId, body);
  }

  @Post(':tenantId/purchases')
  createPurchase(@Param() params: TenantParams, @Body() body: ReceivePurchaseDto) {
    return this.receivePurchaseUseCase.execute(params.tenantId, body);
  }

  @Post(':tenantId/sales')
  createSales(@Param() params: TenantParams, @Body() body: ShipSaleDto) {
    return this.shipSaleUseCase.execute(params.tenantId, body);
  }

  private parseNumber(value: string | undefined, fallback: number): number {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 0) {
      return fallback;
    }
    return parsed;
  }
}
