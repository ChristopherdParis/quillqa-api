import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { TenantModule } from './infrastructure/tenant/tenant.module';
import { InventoryModule } from './infrastructure/inventory/inventory.module';

@Module({
  imports: [PrismaModule, TenantModule, InventoryModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
