import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientService {
  constructor(
    private prisma: PrismaService,
    private tenantContext: TenantContext,
  ) {}

  async create(data: CreatePatientDto) {
    const tenantId = this.tenantContext.getTenantId();

    // Check if MRN already exists for this tenant
    const existing = await this.prisma.patient.findUnique({
      where: {
        mrn_tenantId: {
          mrn: data.mrn,
          tenantId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Patient with this MRN already exists');
    }

    return this.prisma.patient.create({
      data: {
        ...data,
        dateOfBirth: new Date(data.dateOfBirth),
        tenantId,
      },
    });
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const tenantId = this.tenantContext.getTenantId();
    const skip = (page - 1) * limit;

    const where: any = { tenantId, isActive: true };

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { mrn: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [patients, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.patient.count({ where }),
    ]);

    return {
      data: patients,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const tenantId = this.tenantContext.getTenantId();

    const patient = await this.prisma.patient.findFirst({
      where: { id, tenantId, isActive: true },
      include: {
        medicalRecords: {
          include: {
            doctor: true,
            vitals: true,
            prescriptions: { where: { isActive: true } },
          },
          orderBy: { visitDate: 'desc' },
          take: 10,
        },
        appointments: {
          include: {
            doctor: true,
          },
          where: {
            scheduledAt: {
              gte: new Date(),
            },
          },
          orderBy: { scheduledAt: 'asc' },
          take: 5,
        },
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async update(id: string, data: UpdatePatientDto) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(id); // Verify patient exists

    return this.prisma.patient.update({
      where: { id, tenantId },
      data: {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      },
    });
  }

  async delete(id: string) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(id); // Verify patient exists

    return this.prisma.patient.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }

  async getStatistics() {
    const tenantId = this.tenantContext.getTenantId();

    const [total, byGender, recentRegistrations] = await Promise.all([
      this.prisma.patient.count({ where: { tenantId, isActive: true } }),
      this.prisma.patient.groupBy({
        by: ['gender'],
        where: { tenantId, isActive: true },
        _count: true,
      }),
      this.prisma.patient.count({
        where: {
          tenantId,
          isActive: true,
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    return {
      total,
      byGender,
      recentRegistrations,
    };
  }
}
