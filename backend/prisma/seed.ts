import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create tenants
  const tenant1 = await prisma.tenant.upsert({
    where: { subdomain: 'hospital-a' },
    update: {},
    create: {
      name: 'Hospital A',
      subdomain: 'hospital-a',
      settings: {
        timezone: 'America/New_York',
        currency: 'USD',
      },
    },
  });

  const tenant2 = await prisma.tenant.upsert({
    where: { subdomain: 'clinic-b' },
    update: {},
    create: {
      name: 'Clinic B',
      subdomain: 'clinic-b',
      settings: {
        timezone: 'America/Los_Angeles',
        currency: 'USD',
      },
    },
  });

  console.log('Tenants created:', { tenant1, tenant2 });

  // Create doctors for tenant1
  const doctor1 = await prisma.doctor.create({
    data: {
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@hospitala.com',
      phone: '+1234567890',
      specialization: 'Cardiology',
      licenseNumber: 'MD12345',
      tenantId: tenant1.id,
    },
  });

  const doctor2 = await prisma.doctor.create({
    data: {
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@hospitala.com',
      phone: '+1234567891',
      specialization: 'Pediatrics',
      licenseNumber: 'MD12346',
      tenantId: tenant1.id,
    },
  });

  console.log('Doctors created for Hospital A');

  // Create patients for tenant1
  const patient1 = await prisma.patient.create({
    data: {
      mrn: 'MRN001',
      firstName: 'James',
      lastName: 'Wilson',
      dateOfBirth: new Date('1980-05-15'),
      gender: 'Male',
      bloodType: 'A+',
      email: 'james.wilson@email.com',
      phone: '+1234567892',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      emergencyContact: 'Mary Wilson',
      emergencyPhone: '+1234567893',
      tenantId: tenant1.id,
    },
  });

  const patient2 = await prisma.patient.create({
    data: {
      mrn: 'MRN002',
      firstName: 'Emily',
      lastName: 'Davis',
      dateOfBirth: new Date('1992-08-22'),
      gender: 'Female',
      bloodType: 'O+',
      email: 'emily.davis@email.com',
      phone: '+1234567894',
      address: '456 Oak Ave',
      city: 'New York',
      state: 'NY',
      zipCode: '10002',
      emergencyContact: 'Robert Davis',
      emergencyPhone: '+1234567895',
      tenantId: tenant1.id,
    },
  });

  console.log('Patients created for Hospital A');

  // Create medical records
  const medicalRecord1 = await prisma.medicalRecord.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      visitDate: new Date('2024-10-20'),
      visitType: 'OUTPATIENT',
      chiefComplaint: 'Chest pain',
      diagnosis: 'Angina pectoris',
      treatment: 'Prescribed medication and lifestyle changes',
      notes: 'Patient advised to reduce stress and follow up in 2 weeks',
      followUpDate: new Date('2024-11-03'),
      tenantId: tenant1.id,
      vitals: {
        create: {
          bloodPressureSystolic: 140,
          bloodPressureDiastolic: 90,
          heartRate: 75,
          respiratoryRate: 16,
          temperature: 98.6,
          temperatureUnit: 'F',
          weight: 180,
          weightUnit: 'lbs',
          height: 70,
          heightUnit: 'in',
          oxygenSaturation: 98,
          bmi: 25.8,
        },
      },
      prescriptions: {
        create: [
          {
            medication: 'Aspirin',
            dosage: '81mg',
            frequency: 'Once daily',
            duration: '30 days',
            route: 'ORAL',
            instructions: 'Take with food',
            endDate: new Date('2024-11-20'),
          },
          {
            medication: 'Atorvastatin',
            dosage: '20mg',
            frequency: 'Once daily at bedtime',
            duration: '90 days',
            route: 'ORAL',
            instructions: 'Take at the same time each day',
            endDate: new Date('2025-01-20'),
          },
        ],
      },
    },
  });

  const medicalRecord2 = await prisma.medicalRecord.create({
    data: {
      patientId: patient2.id,
      doctorId: doctor2.id,
      visitDate: new Date('2024-10-21'),
      visitType: 'OUTPATIENT',
      chiefComplaint: 'Fever and sore throat',
      diagnosis: 'Acute pharyngitis',
      treatment: 'Antibiotics prescribed',
      notes: 'Patient advised to rest and stay hydrated',
      tenantId: tenant1.id,
      vitals: {
        create: {
          bloodPressureSystolic: 120,
          bloodPressureDiastolic: 80,
          heartRate: 88,
          respiratoryRate: 18,
          temperature: 101.2,
          temperatureUnit: 'F',
          weight: 135,
          weightUnit: 'lbs',
          height: 65,
          heightUnit: 'in',
          oxygenSaturation: 99,
          bmi: 22.5,
        },
      },
      prescriptions: {
        create: [
          {
            medication: 'Amoxicillin',
            dosage: '500mg',
            frequency: 'Three times daily',
            duration: '10 days',
            route: 'ORAL',
            instructions: 'Complete the full course',
            endDate: new Date('2024-10-31'),
          },
        ],
      },
    },
  });

  console.log('Medical records created');

  // Create appointments
  const appointment1 = await prisma.appointment.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      scheduledAt: new Date('2024-11-03T10:00:00'),
      endTime: new Date('2024-11-03T10:30:00'),
      status: 'SCHEDULED',
      type: 'FOLLOWUP',
      reason: 'Follow-up for chest pain',
      notes: 'Review medication effectiveness',
      tenantId: tenant1.id,
    },
  });

  const appointment2 = await prisma.appointment.create({
    data: {
      patientId: patient2.id,
      doctorId: doctor2.id,
      scheduledAt: new Date('2024-10-25T14:00:00'),
      endTime: new Date('2024-10-25T14:30:00'),
      status: 'SCHEDULED',
      type: 'FOLLOWUP',
      reason: 'Check recovery from pharyngitis',
      tenantId: tenant1.id,
    },
  });

  console.log('Appointments created');

  // Create some data for tenant2
  const doctor3 = await prisma.doctor.create({
    data: {
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael.brown@clinicb.com',
      phone: '+1234567896',
      specialization: 'General Practice',
      licenseNumber: 'MD12347',
      tenantId: tenant2.id,
    },
  });

  const patient3 = await prisma.patient.create({
    data: {
      mrn: 'MRN001', // Same MRN as tenant1, but different tenant
      firstName: 'Robert',
      lastName: 'Taylor',
      dateOfBirth: new Date('1975-03-10'),
      gender: 'Male',
      bloodType: 'B+',
      email: 'robert.taylor@email.com',
      phone: '+1234567897',
      address: '789 Pine St',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      tenantId: tenant2.id,
    },
  });

  console.log('Doctors and patients created for Clinic B');

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
