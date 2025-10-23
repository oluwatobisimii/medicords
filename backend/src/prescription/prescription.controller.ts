import { Controller, Get, Patch, Param, Query } from '@nestjs/common';
import { PrescriptionService } from './prescription.service';

@Controller('prescriptions')
export class PrescriptionController {
  constructor(private prescriptionService: PrescriptionService) {}

  @Get('patient/:patientId')
  findByPatient(
    @Param('patientId') patientId: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.prescriptionService.findByPatient(
      patientId,
      activeOnly === 'false' ? false : true,
    );
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.prescriptionService.deactivate(id);
  }
}
