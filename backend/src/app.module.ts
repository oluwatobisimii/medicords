import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/prisma.module';
import { TenantModule } from './tenant/tenant.module';

import { PatientModule } from './patient/patient.module';
import { DoctorModule } from './doctor/doctor.module';
import { MedicalRecordModule } from './medical-record/medical-record.module';
import { AppointmentModule } from './appointment/appointment.module';
import { PrescriptionModule } from './prescription/prescription.module';
import { VitalSignsModule } from './vital-signs/vital-signs.module';
import { TenantMiddleware } from './tenant/tenant.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    TenantModule,
    PatientModule,
    DoctorModule,
    MedicalRecordModule,
    AppointmentModule,
    PrescriptionModule,
    VitalSignsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .exclude('api/v1/tenants/(.*)')
      .forRoutes('*');
  }
}
