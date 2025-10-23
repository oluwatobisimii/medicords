import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentService {
  constructor(
    private prisma: PrismaService,
    private tenantContext: TenantContext,
  ) {}

  async create(data: CreateAppointmentDto) {
    const tenantId = this.tenantContext.getTenantId();

    // Verify patient and doctor
    const [patient, doctor] = await Promise.all([
      this.prisma.patient.findFirst({
        where: { id: data.patientId, tenantId, isActive: true },
      }),
      this.prisma.doctor.findFirst({
        where: { id: data.doctorId, tenantId, isActive: true },
      }),
    ]);

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    const scheduledAt = new Date(data.scheduledAt);
    const endTime = new Date(data.endTime);

    // Check for scheduling conflicts
    const conflict = await this.prisma.appointment.findFirst({
      where: {
        tenantId,
        doctorId: data.doctorId,
        status: { in: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'] },
        OR: [
          {
            AND: [
              { scheduledAt: { lte: scheduledAt } },
              { endTime: { gt: scheduledAt } },
            ],
          },
          {
            AND: [
              { scheduledAt: { lt: endTime } },
              { endTime: { gte: endTime } },
            ],
          },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException('Doctor is not available at this time');
    }

    return this.prisma.appointment.create({
      data: {
        ...data,
        scheduledAt,
        endTime,
        status: 'SCHEDULED',
        tenantId,
      },
      include: {
        patient: true,
        doctor: true,
      },
    });
  }

  async findAll(
    doctorId?: string,
    patientId?: string,
    startDate?: string,
    endDate?: string,
    status?: string,
  ) {
    const tenantId = this.tenantContext.getTenantId();

    const where: any = { tenantId };

    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;

    if (startDate && endDate) {
      where.scheduledAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    return this.prisma.appointment.findMany({
      where,
      include: {
        patient: true,
        doctor: true,
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const tenantId = this.tenantContext.getTenantId();

    const appointment = await this.prisma.appointment.findFirst({
      where: { id, tenantId },
      include: {
        patient: true,
        doctor: true,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return appointment;
  }

  async update(id: string, data: UpdateAppointmentDto) {
    const tenantId = this.tenantContext.getTenantId();

    await this.findOne(id);

    return this.prisma.appointment.update({
      where: { id, tenantId },
      data: {
        ...data,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
        endTime: data.endTime ? new Date(data.endTime) : undefined,
        status: data.status as any,
      },
      include: {
        patient: true,
        doctor: true,
      },
    });
  }

  async cancel(id: string) {
    return this.update(id, { status: 'CANCELLED' });
  }

  async getTodayAppointments() {
    const tenantId = this.tenantContext.getTenantId();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.prisma.appointment.findMany({
      where: {
        tenantId,
        scheduledAt: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        patient: true,
        doctor: true,
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }
}