import { generateAiText } from "@/lib/ai/openai";
import { getInsuranceOverview, getInsurancePolicies } from "@/lib/insurance/queries";
import { insuranceStatusLabels, insuranceTypeLabels } from "@/lib/shared/labels";

export async function generateInsuranceAnalysis() {
  const [overview, policies] = await Promise.all([getInsuranceOverview(), getInsurancePolicies()]);

  const prompt = `
你是家庭保障分析助手。请基于家庭保单档案分析保障结构。

必须遵守：
1. 仅供参考，不构成保险建议。
2. 不做销售推荐。
3. 不承诺理赔结果。
4. 信息不足时明确说“资料不足”。

请输出：
家庭保障摘要
可能的保障缺口
保费支出提示
下一步整理建议
免责声明：仅供参考，不构成保险建议。

家庭总保额：${overview.totalCoverage}
家庭年保费：${overview.annualPremium}
初步缺口：${overview.gaps.join("；") || "暂无明显缺口"}

保单列表：
${policies
  .map(
    (policy) =>
      `- ${policy.policyName}，被保人 ${policy.insuredPerson ?? "未知"}，${insuranceTypeLabels[policy.insuranceType]}，保额 ${
        policy.coverageAmount ?? "未知"
      }，年保费 ${policy.annualPremium ?? "未知"}，状态 ${insuranceStatusLabels[policy.status]}`
  )
  .join("\n")}
`;

  return generateAiText(prompt);
}
