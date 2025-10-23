import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../tenant/tenant.context';

@Injectable()
export class DoctorService {
  constructor(
    private prisma: PrismaService,
    private tenantContext: TenantContext,
  ) {}

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    specialization: string;
    licenseNumber: string;
  }) {
    const tenantId = this.tenantContext.getTenantId();

    // Check if email already exists for this tenant
    const existing = await this.prisma.doctor.findUnique({
      where: {
        email_tenantId: {
          email: data.email,
          tenantId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Doctor with this email already exists');
    }

    return this.prisma.doctor.create({
      data: {
        ...data,
        tenantId,
      },
    });
  }

  async findAll(specialization?: string) {
    const tenantId = this.tenantContext.getTenantId();

    const where: any = { tenantId, isActive: true };
    if (specialization) {
      where.specialization = specialization;
    }

    return this.prisma.doctor.findMany({
      where,
      orderBy: { lastName: 'asc' },
    });
  }

  async findOne(id: string) {
    const tenantId = this.tenantContext.getTenantId();

    const doctor = await this.prisma.doctor.findFirst({
      where: { id, tenantId, isActive: true },
      include: {
        _count: {
          select: {
            appointments: true,
            medicalRecords: true,
          },
        },
      },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    return doctor;
  }

  async update(id: string, data: any) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(id);

    return this.prisma.doctor.update({
      where: { id, tenantId },
      data,
    });
  }

  async delete(id: string) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(id);

    return this.prisma.doctor.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }

  async getSchedule(doctorId: string, startDate: Date, endDate: Date) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(doctorId);

    return this.prisma.appointment.findMany({
      where: {
        tenantId,
        doctorId,
        scheduledAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        patient: true,
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }
}
