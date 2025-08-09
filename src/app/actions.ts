
"use server";

import { generateWeeklyContentPlan } from "@/ai/flows/generate-weekly-content-plan";
import { regenerateDailyContent } from "@/ai/flows/regenerate-daily-content";
import type { GenerateWeeklyContentPlanInput } from "@/ai/flows/generate-weekly-content-plan";
import type { RegenerateDailyContentInput } from "@/ai/flows/regenerate-daily-content";

export async function generatePlanAction(
  input: GenerateWeeklyContentPlanInput
) {
  try {
    const result = await generateWeeklyContentPlan(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error generating weekly content plan:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return { success: false, error: `Failed to generate plan: ${errorMessage}` };
  }
}

export async function regenerateDayAction(input: RegenerateDailyContentInput) {
  try {
    const result = await regenerateDailyContent(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error regenerating daily content:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return {
      success: false,
      error: `Failed to regenerate content for the day: ${errorMessage}`,
    };
  }
}

    