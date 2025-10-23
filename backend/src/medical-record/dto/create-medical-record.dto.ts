import { IsString, IsNotEmpty, IsOptional, IsDateString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class VitalSignsDto {
  @IsOptional()
  bloodPressureSystolic?: number;

  @IsOptional()
  bloodPressureDiastolic?: number;

  @IsOptional()
  heartRate?: number;

  @IsOptional()
  respiratoryRate?: number;

  @IsOptional()
  temperature?: number;

  @IsString()
  @IsOptional()
  temperatureUnit?: string;

  @IsOptional()
  weight?: number;

  @IsString()
  @IsOptional()
  weightUnit?: string;

  @IsOptional()
  height?: number;

  @IsString()
  @IsOptional()
  heightUnit?: string;

  @IsOptional()
  oxygenSaturation?: number;
}

class PrescriptionDto {
  @IsString()
  @IsNotEmpty()
  medication: string;

  @IsString()
  @IsNotEmpty()
  dosage: string;

  @IsString()
  @IsNotEmpty()
  frequency: string;

  @IsString()
  @IsNotEmpty()
  duration: string;

  @IsString()
  @IsOptional()
  route?: string;

  @IsString()
  @IsOptional()
  instructions?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;
}

export class CreateMedicalRecordDto {
  @IsString()
  @IsNotEmpty()
  patientId: string;

  @IsString()
  @IsNotEmpty()
  doctorId: string;

  @IsDateString()
  visitDate: string;

  @IsString()
  @IsNotEmpty()
  visitType: string;

  @IsString()
  @IsNotEmpty()
  chiefComplaint: string;

  @IsString()
  @IsNotEmpty()
  diagnosis: string;

  @IsString()
  @IsNotEmpty()
  treatment: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsDateString()
  @IsOptional()
  followUpDate?: string;

  @ValidateNested()
  @Type(() => VitalSignsDto)
  @IsOptional()
  vitals?: VitalSignsDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionDto)
  @IsOptional()
  prescriptions?: PrescriptionDto[];
}