import { PrismaClient } from "@prisma/client";

process.env.DATABASE_URL ??= "file:../data/dev.db";

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.familyMember.count();

  if (count > 0) {
    return;
  }

  const self = await prisma.familyMember.create({
    data: {
      name: "家庭成员示例",
      gender: "UNKNOWN",
      relationship: "SELF",
      birthDate: new Date("1990-01-01"),
      heightCm: 170,
      weightKg: 65
    }
  });

  await prisma.healthProfileEntry.createMany({
    data: [
      {
        memberId: self.id,
        type: "PAST_ILLNESS",
        title: "既往病史示例",
        description: "这里记录长期需要关注的健康事件。"
      },
      {
        memberId: self.id,
        type: "ALLERGY",
        title: "过敏史示例",
        description: "例如药物、食物或环境过敏。"
      }
    ]
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
