CREATE TABLE "TreatmentEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "eventDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "context" TEXT,
    "aiSummary" TEXT,
    "analyzedAt" DATETIME,
    "disclaimer" TEXT NOT NULL DEFAULT '本分析仅供参考，不能替代专业医生意见。',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TreatmentEvent_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "FamilyMember" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "TreatmentEventReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TreatmentEventReport_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "TreatmentEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TreatmentEventReport_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "HealthReport" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "TreatmentEvent_memberId_idx" ON "TreatmentEvent"("memberId");
CREATE INDEX "TreatmentEvent_eventDate_idx" ON "TreatmentEvent"("eventDate");
CREATE INDEX "TreatmentEvent_analyzedAt_idx" ON "TreatmentEvent"("analyzedAt");
CREATE INDEX "TreatmentEventReport_eventId_idx" ON "TreatmentEventReport"("eventId");
CREATE INDEX "TreatmentEventReport_reportId_idx" ON "TreatmentEventReport"("reportId");
CREATE UNIQUE INDEX "TreatmentEventReport_eventId_reportId_key" ON "TreatmentEventReport"("eventId", "reportId");
