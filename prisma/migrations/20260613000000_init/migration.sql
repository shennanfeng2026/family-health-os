-- CreateTable
CREATE TABLE "FamilyMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "gender" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "birthDate" DATETIME,
    "bloodType" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "heightCm" REAL,
    "weightKg" REAL,
    "phone" TEXT,
    "relationship" TEXT NOT NULL,
    "avatarFileId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HealthProfileEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "occurredAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HealthProfileEntry_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PhysicalExam" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "examDate" DATETIME NOT NULL,
    "heightCm" REAL,
    "weightKg" REAL,
    "bmi" REAL,
    "systolicBp" INTEGER,
    "diastolicBp" INTEGER,
    "fastingGlucose" REAL,
    "hba1c" REAL,
    "totalCholesterol" REAL,
    "triglycerides" REAL,
    "ldl" REAL,
    "hdl" REAL,
    "uricAcid" REAL,
    "liverFunction" TEXT,
    "kidneyFunction" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PhysicalExam_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MedicalVisit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "visitDate" DATETIME NOT NULL,
    "hospital" TEXT,
    "department" TEXT,
    "doctor" TEXT,
    "chiefComplaint" TEXT,
    "diagnosis" TEXT,
    "treatmentPlan" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MedicalVisit_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HealthReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "reportDate" DATETIME NOT NULL,
    "summary" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HealthReport_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VaccinationRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "vaccineName" TEXT NOT NULL,
    "vaccinationDate" DATETIME NOT NULL,
    "nextDueDate" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VaccinationRecord_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MedicationRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "medicineName" TEXT NOT NULL,
    "dosage" TEXT,
    "frequency" TEXT,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MedicationRecord_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Reminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "remindAt" DATETIME NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Reminder_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AiHealthSummary" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "riskHints" TEXT,
    "trendAnalysis" TEXT,
    "disclaimer" TEXT NOT NULL DEFAULT '本分析仅供参考，不能替代专业医生意见。',
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AiHealthSummary_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FileAsset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "medicalVisitId" TEXT,
    "healthReportId" TEXT,
    "fileType" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "storedName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FileAsset_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FileAsset_medicalVisitId_fkey" FOREIGN KEY ("medicalVisitId") REFERENCES "MedicalVisit" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "FileAsset_healthReportId_fkey" FOREIGN KEY ("healthReportId") REFERENCES "HealthReport" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "FamilyMember_relationship_idx" ON "FamilyMember"("relationship");
CREATE INDEX "FamilyMember_name_idx" ON "FamilyMember"("name");
CREATE INDEX "HealthProfileEntry_memberId_idx" ON "HealthProfileEntry"("memberId");
CREATE INDEX "HealthProfileEntry_type_idx" ON "HealthProfileEntry"("type");
CREATE INDEX "HealthProfileEntry_occurredAt_idx" ON "HealthProfileEntry"("occurredAt");
CREATE INDEX "PhysicalExam_memberId_idx" ON "PhysicalExam"("memberId");
CREATE INDEX "PhysicalExam_examDate_idx" ON "PhysicalExam"("examDate");
CREATE INDEX "MedicalVisit_memberId_idx" ON "MedicalVisit"("memberId");
CREATE INDEX "MedicalVisit_visitDate_idx" ON "MedicalVisit"("visitDate");
CREATE INDEX "MedicalVisit_hospital_idx" ON "MedicalVisit"("hospital");
CREATE INDEX "MedicalVisit_department_idx" ON "MedicalVisit"("department");
CREATE INDEX "HealthReport_memberId_idx" ON "HealthReport"("memberId");
CREATE INDEX "HealthReport_reportType_idx" ON "HealthReport"("reportType");
CREATE INDEX "HealthReport_reportDate_idx" ON "HealthReport"("reportDate");
CREATE INDEX "VaccinationRecord_memberId_idx" ON "VaccinationRecord"("memberId");
CREATE INDEX "VaccinationRecord_nextDueDate_idx" ON "VaccinationRecord"("nextDueDate");
CREATE INDEX "MedicationRecord_memberId_idx" ON "MedicationRecord"("memberId");
CREATE INDEX "MedicationRecord_isActive_idx" ON "MedicationRecord"("isActive");
CREATE INDEX "MedicationRecord_startDate_idx" ON "MedicationRecord"("startDate");
CREATE INDEX "MedicationRecord_endDate_idx" ON "MedicationRecord"("endDate");
CREATE INDEX "Reminder_memberId_idx" ON "Reminder"("memberId");
CREATE INDEX "Reminder_type_idx" ON "Reminder"("type");
CREATE INDEX "Reminder_remindAt_idx" ON "Reminder"("remindAt");
CREATE INDEX "Reminder_isCompleted_idx" ON "Reminder"("isCompleted");
CREATE INDEX "AiHealthSummary_memberId_idx" ON "AiHealthSummary"("memberId");
CREATE INDEX "AiHealthSummary_generatedAt_idx" ON "AiHealthSummary"("generatedAt");
CREATE INDEX "FileAsset_memberId_idx" ON "FileAsset"("memberId");
CREATE INDEX "FileAsset_medicalVisitId_idx" ON "FileAsset"("medicalVisitId");
CREATE INDEX "FileAsset_healthReportId_idx" ON "FileAsset"("healthReportId");
CREATE INDEX "FileAsset_fileType_idx" ON "FileAsset"("fileType");
