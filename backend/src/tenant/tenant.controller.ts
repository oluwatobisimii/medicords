import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { TenantService } from './tenant.service';

@Controller('tenants')
export class TenantController {
  constructor(private tenantService: TenantService) {}

  @Post()
  create(@Body() data: { name: string; subdomain: string; settings?: any }) {
    return this.tenantService.create(data);
  }

  @Get()
  findAll() {
    return this.tenantService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tenantService.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.tenantService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.tenantService.delete(id);
  }
}
