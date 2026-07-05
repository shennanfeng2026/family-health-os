CREATE TABLE "InsurancePolicy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "policyName" TEXT NOT NULL,
    "insuranceCompany" TEXT,
    "insuranceType" TEXT NOT NULL,
    "policyHolder" TEXT,
    "insuredPerson" TEXT,
    "beneficiary" TEXT,
    "policyNumber" TEXT,
    "effectiveDate" DATETIME,
    "expiryDate" DATETIME,
    "paymentMethod" TEXT,
    "annualPremium" REAL,
    "coverageAmount" REAL,
    "status" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "notes" TEXT,
    "aiSummary" TEXT,
    "analyzedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

INSERT OR IGNORE INTO "FamilyMember" (
    "id",
    "name",
    "gender",
    "bloodType",
    "relationship",
    "createdAt",
    "updatedAt"
) VALUES (
    'insurance',
    '保险文件系统占位',
    'UNKNOWN',
    'UNKNOWN',
    'OTHER',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

ALTER TABLE "FileAsset" ADD COLUMN "insurancePolicyId" TEXT;

CREATE INDEX "InsurancePolicy_insuranceType_idx" ON "InsurancePolicy"("insuranceType");
CREATE INDEX "InsurancePolicy_status_idx" ON "InsurancePolicy"("status");
CREATE INDEX "InsurancePolicy_policyHolder_idx" ON "InsurancePolicy"("policyHolder");
CREATE INDEX "InsurancePolicy_insuredPerson_idx" ON "InsurancePolicy"("insuredPerson");
CREATE INDEX "InsurancePolicy_expiryDate_idx" ON "InsurancePolicy"("expiryDate");
CREATE INDEX "FileAsset_insurancePolicyId_idx" ON "FileAsset"("insurancePolicyId");
