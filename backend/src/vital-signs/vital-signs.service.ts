import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../tenant/tenant.context';

@Injectable()
export class VitalSignsService {
  constructor(
    private prisma: PrismaService,
    private tenantContext: TenantContext,
  ) {}

  async findByPatient(patientId: string, limit = 10) {
    const tenantId = this.tenantContext.getTenantId();

    return this.prisma.vitalSigns.findMany({
      where: {
        medicalRecord: {
          patientId,
          tenantId,
        },
      },
      include: {
        medicalRecord: {
          select: {
            visitDate: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async getTrends(patientId: string, days = 30) {
    const tenantId = this.tenantContext.getTenantId();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.vitalSigns.findMany({
      where: {
        medicalRecord: {
          patientId,
          tenantId,
          visitDate: {
            gte: startDate,
          },
        },
      },
      include: {
        medicalRecord: {
          select: {
            visitDate: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }
}
