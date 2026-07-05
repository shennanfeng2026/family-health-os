"use server";

import { generateInsuranceAnalysis } from "@/lib/insurance/analysis";

export type InsuranceAnalysisState = {
  error?: string;
  result?: string;
};

export async function runInsuranceAnalysis(): Promise<InsuranceAnalysisState> {
  try {
    return { result: await generateInsuranceAnalysis() };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "AI 保障分析失败" };
  }
}
