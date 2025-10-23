import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { MedicalRecordController } from './medical-record.controller';
import { MedicalRecordService } from './medical-record.service';


@Module({
  imports: [TenantModule],
  controllers: [MedicalRecordController],
  providers: [MedicalRecordService],
  exports: [MedicalRecordService],
})
export class MedicalRecordModule {}
