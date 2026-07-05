CREATE TABLE "TreatmentEventVisit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "visitId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TreatmentEventVisit_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "TreatmentEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TreatmentEventVisit_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "MedicalVisit" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "TreatmentEventExam" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TreatmentEventExam_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "TreatmentEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TreatmentEventExam_examId_fkey" FOREIGN KEY ("examId") REFERENCES "PhysicalExam" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "TreatmentEventMedication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "medicationId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TreatmentEventMedication_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "TreatmentEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TreatmentEventMedication_medicationId_fkey" FOREIGN KEY ("medicationId") REFERENCES "MedicationRecord" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "TreatmentEventVisit_eventId_idx" ON "TreatmentEventVisit"("eventId");
CREATE INDEX "TreatmentEventVisit_visitId_idx" ON "TreatmentEventVisit"("visitId");
CREATE UNIQUE INDEX "TreatmentEventVisit_eventId_visitId_key" ON "TreatmentEventVisit"("eventId", "visitId");

CREATE INDEX "TreatmentEventExam_eventId_idx" ON "TreatmentEventExam"("eventId");
CREATE INDEX "TreatmentEventExam_examId_idx" ON "TreatmentEventExam"("examId");
CREATE UNIQUE INDEX "TreatmentEventExam_eventId_examId_key" ON "TreatmentEventExam"("eventId", "examId");

CREATE INDEX "TreatmentEventMedication_eventId_idx" ON "TreatmentEventMedication"("eventId");
CREATE INDEX "TreatmentEventMedication_medicationId_idx" ON "TreatmentEventMedication"("medicationId");
CREATE UNIQUE INDEX "TreatmentEventMedication_eventId_medicationId_key" ON "TreatmentEventMedication"("eventId", "medicationId");
