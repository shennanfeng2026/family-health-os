ALTER TABLE "InsurancePolicy" ADD COLUMN "nextPremiumDueDate" DATETIME;

CREATE TABLE "InsurancePremiumReminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "policyId" TEXT NOT NULL,
    "dueDate" DATETIME NOT NULL,
    "title" TEXT NOT NULL,
    "amount" REAL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InsurancePremiumReminder_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "InsurancePolicy" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "InsuranceClaim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "incidentDate" DATETIME NOT NULL,
    "claimantName" TEXT NOT NULL,
    "insuranceCompany" TEXT,
    "insuranceProduct" TEXT,
    "requestedAmount" REAL,
    "paidAmount" REAL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

ALTER TABLE "FileAsset" ADD COLUMN "insuranceClaimId" TEXT;

CREATE INDEX "InsurancePolicy_nextPremiumDueDate_idx" ON "InsurancePolicy"("nextPremiumDueDate");
CREATE INDEX "InsurancePremiumReminder_policyId_idx" ON "InsurancePremiumReminder"("policyId");
CREATE INDEX "InsurancePremiumReminder_dueDate_idx" ON "InsurancePremiumReminder"("dueDate");
CREATE INDEX "InsurancePremiumReminder_isCompleted_idx" ON "InsurancePremiumReminder"("isCompleted");
CREATE INDEX "InsuranceClaim_incidentDate_idx" ON "InsuranceClaim"("incidentDate");
CREATE INDEX "InsuranceClaim_claimantName_idx" ON "InsuranceClaim"("claimantName");
CREATE INDEX "InsuranceClaim_insuranceCompany_idx" ON "InsuranceClaim"("insuranceCompany");
CREATE INDEX "FileAsset_insuranceClaimId_idx" ON "FileAsset"("insuranceClaimId");
