"use server";

import { revalidatePath } from "next/cache";
import { generateHealthSummary } from "@/lib/ai/health-summary";

export type AiSummaryActionState = {
  error?: string;
  success?: string;
};

export async function createAiHealthSummary(
  memberId: string,
  _: AiSummaryActionState
): Promise<AiSummaryActionState> {
  try {
    await generateHealthSummary(memberId);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "AI 总结生成失败" };
  }

  revalidatePath(`/members/${memberId}/ai`);
  revalidatePath(`/members/${memberId}`);
  return { success: "AI 健康时间线总览已生成" };
}
