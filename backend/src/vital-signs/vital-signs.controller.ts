import { Controller, Get, Param, Query } from '@nestjs/common';
import { VitalSignsService } from './vital-signs.service';

@Controller('vital-signs')
export class VitalSignsController {
  constructor(private vitalSignsService: VitalSignsService) {}

  @Get('patient/:patientId')
  findByPatient(
    @Param('patientId') patientId: string,
    @Query('limit') limit?: string,
  ) {
    return this.vitalSignsService.findByPatient(
      patientId,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('patient/:patientId/trends')
  getTrends(
    @Param('patientId') patientId: string,
    @Query('days') days?: string,
  ) {
    return this.vitalSignsService.getTrends(
      patientId,
      days ? parseInt(days) : 30,
    );
  }
}
