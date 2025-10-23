import { Module } from '@nestjs/common';

import { TenantModule } from '../tenant/tenant.module';
import { VitalSignsController } from './vital-signs.controller';
import { VitalSignsService } from './vital-signs.service';

@Module({
  imports: [TenantModule],
  controllers: [VitalSignsController],
  providers: [VitalSignsService],
  exports: [VitalSignsService],
})
export class VitalSignsModule {}
