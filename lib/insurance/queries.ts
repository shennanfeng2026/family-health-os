import { prisma } from "@/lib/db/prisma";

export async function getInsurancePolicies() {
  return prisma.insurancePolicy.findMany({
    orderBy: [{ status: "asc" }, { expiryDate: "asc" }, { createdAt: "desc" }],
    include: { files: true }
  });
}

export async function getInsurancePremiumReminders(days = 30) {
  return prisma.insurancePremiumReminder.findMany({
    where: {
      isCompleted: false,
      dueDate: {
        gte: new Date(),
        lte: new Date(Date.now() + days * 24 * 60 * 60 * 1000)
      }
    },
    orderBy: { dueDate: "asc" },
    include: { policy: true }
  });
}

export async function getInsuranceOverview() {
  const policies = await prisma.insurancePolicy.findMany({
    where: { status: { in: ["ACTIVE", "PAID_UP"] } },
    orderBy: [{ insuredPerson: "asc" }, { insuranceType: "asc" }]
  });

  const totalCoverage = policies.reduce((sum, policy) => sum + (policy.coverageAmount ?? 0), 0);
  const annualPremium = policies.reduce((sum, policy) => sum + (policy.annualPremium ?? 0), 0);
  const byPerson = new Map<string, typeof policies>();

  for (const policy of policies) {
    const name = policy.insuredPerson || "未填写被保人";
    byPerson.set(name, [...(byPerson.get(name) ?? []), policy]);
  }

  const gaps = Array.from(byPerson.entries()).flatMap(([person, items]) => {
    const types = new Set(items.map((item) => item.insuranceType));
    const result: string[] = [];
    if (!types.has("MILLION_MEDICAL")) result.push(`${person} 缺少百万医疗`);
    if (!types.has("CRITICAL_ILLNESS")) result.push(`${person} 缺少重疾险`);
    if (!types.has("ACCIDENT")) result.push(`${person} 缺少意外险`);
    return result;
  });

  return {
    totalCoverage,
    annualPremium,
    annualExpense: annualPremium,
    byPerson: Array.from(byPerson.entries()).map(([person, items]) => ({ person, policies: items })),
    gaps
  };
}

export async function getInsurancePolicyById(policyId: string) {
  return prisma.insurancePolicy.findUnique({
    where: { id: policyId },
    include: { files: true }
  });
}

export async function getInsuranceStats() {
  const [policyCount, activeCount, expiringSoonCount] = await Promise.all([
    prisma.insurancePolicy.count(),
    prisma.insurancePolicy.count({ where: { status: "ACTIVE" } }),
    prisma.insurancePolicy.count({
      where: {
        expiryDate: {
          gte: new Date(),
          lte: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
        }
      }
    })
  ]);

  return { policyCount, activeCount, expiringSoonCount };
}
