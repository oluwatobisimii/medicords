# Multi-Tenant EHR System

A comprehensive Electronic Health Record (EHR) system built with NestJS that supports multi-tenancy, allowing multiple healthcare organizations to use the same application with complete data isolation.

## Features

### 🏥 Core EHR Functionality
- **Patient Management**: Complete patient records with demographics, contact info, and emergency contacts
- **Medical Records**: Visit notes, diagnosis, treatment plans with version history
- **Vital Signs**: Blood pressure, heart rate, temperature, weight, height, BMI tracking
- **Prescriptions**: Medication management with dosage, frequency, and duration
- **Appointments**: Scheduling system with conflict detection
- **Lab Results**: Track test orders and results
- **Doctor Management**: Healthcare provider profiles and specializations

### 🔐 Multi-Tenancy
- **Tenant Isolation**: Complete data separation between organizations
- **Subdomain/Header Support**: Access via subdomain (hospital-a.ehr.com) or X-Tenant-ID header
- **Schema-per-Tenant Ready**: Infrastructure supports both shared and isolated database schemas

### 📊 Advanced Features
- Patient history with timeline view
- Active prescription tracking
- Appointment conflict detection
- Patient statistics and analytics
- Vital signs trends and charts
- Search functionality across patients

## Tech Stack

- **Framework**: NestJS 10.x
- **Database**: PostgreSQL with Prisma ORM
- **Validation**: class-validator & class-transformer
- **Language**: TypeScript

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd ehr-system
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Initialize the database
```bash
npx prisma generate
npx prisma migrate dev --name init
```

5. Seed the database (optional)
```bash
npm run seed
```

6. Start the application
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000/api/v1`

## Database Setup

The system uses PostgreSQL. Make sure you have PostgreSQL installed and running.

```bash
# Create database
createdb ehr_db

# Run migrations
npx prisma migrate dev

# Open Prisma Studio to view data
npx prisma studio
```

## API Endpoints

### Tenants
- `POST /api/v1/tenants` - Create a new tenant
- `GET /api/v1/tenants` - List all tenants
- `GET /api/v1/tenants/:id` - Get tenant details
- `PUT /api/v1/tenants/:id` - Update tenant
- `DELETE /api/v1/tenants/:id` - Deactivate tenant

### Patients
- `POST /api/v1/patients` - Create patient
- `GET /api/v1/patients` - List patients (with pagination & search)
- `GET /api/v1/patients/:id` - Get patient details
- `PUT /api/v1/patients/:id` - Update patient
- `DELETE /api/v1/patients/:id` - Deactivate patient
- `GET /api/v1/patients/statistics` - Get patient statistics

### Doctors
- `POST /api/v1/doctors` - Create doctor
- `GET /api/v1/doctors` - List doctors
- `GET /api/v1/doctors/:id` - Get doctor details
- `GET /api/v1/doctors/:id/schedule` - Get doctor's schedule
- `PUT /api/v1/doctors/:id` - Update doctor
- `DELETE /api/v1/doctors/:id` - Deactivate doctor

### Medical Records
- `POST /api/v1/medical-records` - Create medical record
- `GET /api/v1/medical-records/patient/:patientId` - Get patient's records
- `GET /api/v1/medical-records/patient/:patientId/history` - Get complete patient history
- `GET /api/v1/medical-records/:id` - Get record details
- `PUT /api/v1/medical-records/:id` - Update record

### Appointments
- `POST /api/v1/appointments` - Create appointment
- `GET /api/v1/appointments` - List appointments (with filters)
- `GET /api/v1/appointments/today` - Get today's appointments
- `GET /api/v1/appointments/:id` - Get appointment details
- `PUT /api/v1/appointments/:id` - Update appointment
- `PATCH /api/v1/appointments/:id/cancel` - Cancel appointment

### Prescriptions
- `GET /api/v1/prescriptions/patient/:patientId` - Get patient prescriptions
- `PATCH /api/v1/prescriptions/:id/deactivate` - Deactivate prescription

### Vital Signs
- `GET /api/v1/vital-signs/patient/:patientId` - Get patient vital signs
- `GET /api/v1/vital-signs/patient/:patientId/trends` - Get vital signs trends

## Usage Examples

### 1. Create a Tenant
```bash
curl -X POST http://localhost:3000/api/v1/tenants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "City Hospital",
    "subdomain": "city-hospital"
  }'
```

### 2. Create a Patient (with tenant header)
```bash
curl -X POST http://localhost:3000/api/v1/patients \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: <tenant-id>" \
  -d '{
    "mrn": "MRN12345",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1985-06-15",
    "gender": "Male",
    "phone": "+1234567890",
    "email": "john.doe@email.com",
    "address": "123 Main St",
    "bloodType": "A+"
  }'
```

### 3. Create a Medical Record
```bash
curl -X POST http://localhost:3000/api/v1/medical-records \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: <tenant-id>" \
  -d '{
    "patientId": "<patient-id>",
    "doctorId": "<doctor-id>",
    "visitDate": "2024-10-23",
    "visitType": "OUTPATIENT",
    "chiefComplaint": "Headache",
    "diagnosis": "Migraine",
    "treatment": "Prescribed pain medication",
    "vitals": {
      "bloodPressureSystolic": 120,
      "bloodPressureDiastolic": 80,
      "heartRate": 72,
      "temperature": 98.6,
      "temperatureUnit": "F",
      "weight": 150,
      "weightUnit": "lbs",
      "height": 68,
      "heightUnit": "in"
    },
    "prescriptions": [
      {
        "medication": "Ibuprofen",
        "dosage": "400mg",
        "frequency": "Every 6 hours as needed",
        "duration": "7 days",
        "route": "ORAL"
      }
    ]
  }'
```

### 4. Search Patients
```bash
curl "http://localhost:3000/api/v1/patients?search=john&page=1&limit=10" \
  -H "x-tenant-id: <tenant-id>"
```

### 5. Get Patient History
```bash
curl "http://localhost:3000/api/v1/medical-records/patient/<patient-id>/history" \
  -H "x-tenant-id: <tenant-id>"
```

## Multi-Tenancy Implementation

The system implements tenant isolation at multiple levels:

1. **Middleware Layer**: Extracts tenant from subdomain or header
2. **Context Layer**: Stores tenant ID in request scope
3. **Service Layer**: All queries automatically filter by tenant ID
4. **Database Layer**: Tenant ID is part of composite unique constraints

### Accessing Different Tenants

**Via Subdomain:**
```
http://hospital-a.localhost:3000/api/v1/patients
```

**Via Header:**
```bash
curl http://localhost:3000/api/v1/patients \
  -H "x-tenant-id: tenant-uuid"
```

## Project Structure

```
src/
├── common/              # Shared utilities
│   ├── decorators/      # Custom decorators
│   ├── filters/         # Exception filters
│   ├── interceptors/    # Response interceptors
├── config/              # Configuration
├── database/            # Database module & Prisma
├── tenant/              # Multi-tenancy logic
├── patient/             # Patient module
├── doctor/              # Doctor module
├── medical-record/      # Medical records module
├── appointment/         # Appointments module
├── prescription/        # Prescriptions module
├── vital-signs/         # Vital signs module
├── app.module.ts        # Root module
└── main.ts              # Application entry point
```

## Security Considerations

- All queries are automatically scoped to the current tenant
- Tenant middleware runs before all routes (except tenant management)
- Cross-tenant data access is prevented at the service layer
- Tenant validation happens on every request
- Inactive tenants are automatically excluded

## Development

```bash
# Development mode with watch
npm run start:dev

# Production build
npm run build
npm run start:prod

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format
```

## Database Migrations

```bash
# Create a new migration
npx prisma migrate dev --name <migration-name>

# Apply migrations in production
npx prisma migrate deploy

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset
```

## Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/ehr_db"
PORT=3000
NODE_ENV=development
TENANT_HEADER_NAME=x-tenant-id
```

## Performance Optimization

- Database indexes on frequently queried fields
- Pagination on all list endpoints
- Efficient joins using Prisma's include
- Request-scoped tenant context to avoid repeated queries

## Future Enhancements

- [ ] Role-based access control (RBAC)
- [ ] Audit logging
- [ ] File uploads for medical images
- [ ] Real-time notifications
- [ ] Analytics dashboard
- [ ] Billing module
- [ ] Insurance claims processing
- [ ] Telemedicine integration
- [ ] FHIR API compliance
- [ ] HL7 integration

## License

MIT

## Support

For issues and questions, please create an issue in the repository.
*/