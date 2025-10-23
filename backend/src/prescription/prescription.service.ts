import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../tenant/tenant.context';

@Injectable()
export class PrescriptionService {
  constructor(
    private prisma: PrismaService,
    private tenantContext: TenantContext,
  ) {}

  async findByPatient(patientId: string, activeOnly = true) {
    const tenantId = this.tenantContext.getTenantId();

    const where: any = {
      medicalRecord: {
        patientId,
        tenantId,
      },
    };

    if (activeOnly) {
      where.isActive = true;
      where.OR = [
        { endDate: null },
        { endDate: { gte: new Date() } },
      ];
    }

    return this.prisma.prescription.findMany({
      where,
      include: {
        medicalRecord: {
          select: {
            visitDate: true,
            doctor: true,
          },
        },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async deactivate(id: string) {
    const tenantId = this.tenantContext.getTenantId();

    const prescription = await this.prisma.prescription.findFirst({
      where: {
        id,
        medicalRecord: { tenantId },
      },
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

    return this.prisma.prescription.update({
      where: { id },
      data: { isActive: false },
    });
  }
}