import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';

@Injectable()
export class MedicalRecordService {
  constructor(
    private prisma: PrismaService,
    private tenantContext: TenantContext,
  ) {}

  async create(data: CreateMedicalRecordDto) {
    const tenantId = this.tenantContext.getTenantId();

    // Verify patient and doctor belong to tenant
    const [patient, doctor] = await Promise.all([
      this.prisma.patient.findFirst({
        where: { id: data.patientId, tenantId, isActive: true },
      }),
      this.prisma.doctor.findFirst({
        where: { id: data.doctorId, tenantId, isActive: true },
      }),
    ]);

    if (!patient) {
      throw new ForbiddenException('Patient not found in this tenant');
    }

    if (!doctor) {
      throw new ForbiddenException('Doctor not found in this tenant');
    }

    const { vitals, prescriptions, ...recordData } = data;

    // Calculate BMI if height and weight are provided
    let calculatedBmi: number | undefined;
    if (vitals?.height && vitals?.weight) {
      const heightInMeters = vitals.heightUnit === 'cm' 
        ? vitals.height / 100 
        : vitals.height * 0.0254;
      const weightInKg = vitals.weightUnit === 'kg' 
        ? vitals.weight 
        : vitals.weight * 0.453592;
      calculatedBmi = weightInKg / (heightInMeters * heightInMeters);
    }

    return this.prisma.medicalRecord.create({
      data: {
        ...recordData,
        visitDate: new Date(recordData.visitDate),
        followUpDate: recordData.followUpDate ? new Date(recordData.followUpDate) : null,
        tenantId,
        vitals: vitals
          ? {
              create: {
                ...vitals,
                bmi: calculatedBmi,
              },
            }
          : undefined,
        prescriptions: prescriptions
          ? {
              create: prescriptions.map((p) => ({
                ...p,
                endDate: p.endDate ? new Date(p.endDate) : null,
              })),
            }
          : undefined,
      },
      include: {
        patient: true,
        doctor: true,
        vitals: true,
        prescriptions: true,
      },
    });
  }

  async findByPatient(patientId: string, page = 1, limit = 10) {
    const tenantId = this.tenantContext.getTenantId();
    const skip = (page - 1) * limit;

    // Verify patient belongs to tenant
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, tenantId, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const [records, total] = await Promise.all([
      this.prisma.medicalRecord.findMany({
        where: { patientId, tenantId },
        include: {
          doctor: true,
          vitals: true,
          prescriptions: {
            where: { isActive: true },
          },
        },
        orderBy: { visitDate: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.medicalRecord.count({
        where: { patientId, tenantId },
      }),
    ]);

    return {
      data: records,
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

    const record = await this.prisma.medicalRecord.findFirst({
      where: { id, tenantId },
      include: {
        patient: true,
        doctor: true,
        vitals: true,
        prescriptions: true,
        labResults: true,
      },
    });

    if (!record) {
      throw new NotFoundException('Medical record not found');
    }

    return record;
  }

  async update(id: string, data: Partial<CreateMedicalRecordDto>) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(id);

    const { vitals, prescriptions, ...recordData } = data;

    return this.prisma.medicalRecord.update({
      where: { id, tenantId },
      data: {
        ...recordData,
        visitDate: recordData.visitDate ? new Date(recordData.visitDate) : undefined,
        followUpDate: recordData.followUpDate ? new Date(recordData.followUpDate) : undefined,
      },
    });
  }

  async getPatientHistory(patientId: string) {
    const tenantId = this.tenantContext.getTenantId();

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, tenantId, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const [records, activePrescriptions, upcomingAppointments] = await Promise.all([
      this.prisma.medicalRecord.findMany({
        where: { patientId, tenantId },
        include: {
          doctor: true,
          vitals: true,
        },
        orderBy: { visitDate: 'desc' },
        take: 20,
      }),
      this.prisma.prescription.findMany({
        where: {
          medicalRecord: {
            patientId,
            tenantId,
          },
          isActive: true,
          OR: [
            { endDate: null },
            { endDate: { gte: new Date() } },
          ],
        },
        include: {
          medicalRecord: {
            select: {
              visitDate: true,
              doctor: true,
            },
          },
        },
      }),
      this.prisma.appointment.findMany({
        where: {
          patientId,
          tenantId,
          scheduledAt: { gte: new Date() },
          status: { in: ['SCHEDULED', 'CONFIRMED'] },
        },
        include: {
          doctor: true,
        },
        orderBy: { scheduledAt: 'asc' },
      }),
    ]);

    return {
      patient,
      records,
      activePrescriptions,
      upcomingAppointments,
    };
  }
}
