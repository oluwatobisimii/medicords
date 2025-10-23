import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { DoctorService } from './doctor.service';

@Controller('doctors')
export class DoctorController {
  constructor(private doctorService: DoctorService) {}

  @Post()
  create(@Body() data: any) {
    return this.doctorService.create(data);
  }

  @Get()
  findAll(@Query('specialization') specialization?: string) {
    return this.doctorService.findAll(specialization);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.doctorService.findOne(id);
  }

  @Get(':id/schedule')
  getSchedule(
    @Param('id') id: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.doctorService.getSchedule(
      id,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.doctorService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.doctorService.delete(id);
  }
}
