import { Module } from '@nestjs/common';
import { TenantContext } from './tenant.context';
import { TenantController } from './tenant.controller';
import { TenantService } from './tenant.service';


@Module({
  controllers: [TenantController],
  providers: [TenantService, TenantContext],
  exports: [TenantService, TenantContext],
})
export class TenantModule {}
