
'use server';
/**
 * @fileOverview Regenerates content for a single day based on the current plan.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { POST_TYPES, type Framework, type DailyPlan } from '@/lib/types';


const RegenerateDailyContentInputSchema = z.object({
  weeklyTheme: z.string().describe('The weekly theme or goal for the content plan.'),
  keyTalkingPoints: z.string().describe('The key talking points or keywords for the week.'),
  dailyFramework: z.record(z.string(), z.object({
    type: z.string(),
    subType: z.string(),
  })).describe('A framework defining the content type and subtype for each day of the week.'),
  dayToRegenerate: z.string().describe('The day of the week for which to regenerate content.'),
  currentPlan: z.array(z.object({
    day: z.string(),
    prompt: z.string(),
  })).describe("The current 7-day content plan.")
});
export type RegenerateDailyContentInput = z.infer<typeof RegenerateDailyContentInputSchema>;

const RegenerateDailyContentOutputSchema = z.string();
export type RegenerateDailyContentOutput = z.infer<typeof RegenerateDailyContentOutputSchema>;


function getFrameworkDetails(framework: Framework) {
    return Object.entries(framework).map(([day, selection]) => {
        const postType = POST_TYPES.find(p => p.id === selection.type);
        let detail = `- ${day}: ${postType?.name || 'Not Selected'}`;
        if (selection.subType && selection.subType !== 'none' && postType?.subTypes) {
            const subType = postType.subTypes.find(st => st.id === selection.subType);
            if (subType) {
                detail += ` (${subType.name})`;
            }
        }
        return detail;
    }).join('\n');
}

export async function regenerateDailyContent(input: RegenerateDailyContentInput): Promise<RegenerateDailyContentOutput> {
  const result = await regenerateDailyContentFlow(input);
  if (!result) {
    throw new Error("The AI returned an empty response. This could be due to a content safety filter. Please try again with a different input.");
  }
  return result;
}

const regenerateDailyContentPrompt = ai.definePrompt({
  name: 'regenerateDailyContentPrompt',
  input: { schema: z.object({
    basePrompt: z.string(),
    dayToRegenerate: z.string(),
    otherDaysPlan: z.string(),
  })},
  output: { schema: z.string() },
  prompt: `{{{basePrompt}}}

**REGENERATION TASK:**
Your previous suggestion for **{{{dayToRegenerate}}}** was not ideal. Please generate a NEW, creative, and specific post idea just for **{{{dayToRegenerate}}}**.
Make sure it aligns with the weekly theme and framework, and complements the plan for the other days:
{{{otherDaysPlan}}}

Provide ONLY the new post idea for {{{dayToRegenerate}}} as a single string.
`
});

const regenerateDailyContentFlow = ai.defineFlow(
  {
    name: 'regenerateDailyContentFlow',
    inputSchema: RegenerateDailyContentInputSchema,
    outputSchema: z.string().nullable(),
  },
  async ({ weeklyTheme, keyTalkingPoints, dailyFramework, dayToRegenerate, currentPlan }) => {
    
    const frameworkDetails = getFrameworkDetails(dailyFramework as Framework);
    const basePrompt = `
You are an expert marketing strategist AI. Your task is to generate creative and actionable social media post ideas.
The user's AI content writer already knows their brand voice, tone, and business details, so DO NOT mention those.
Focus exclusively on the *content* of the posts.

**Overall Weekly Strategy:**
- **Main Goal/Theme:** ${weeklyTheme}
- **Key Talking Points to Include:** ${keyTalkingPoints || 'None specified'}

**User's 7-Day Marketing Framework:**
${frameworkDetails}
`;

    const otherDaysPlan = currentPlan
        .filter(p => p.day !== dayToRegenerate)
        .map(p => `_On ${p.day}, the plan is:_ ${p.prompt}`)
        .join('\n');

    const { output } = await regenerateDailyContentPrompt({
        basePrompt,
        dayToRegenerate,
        otherDaysPlan,
    });
    return output;
  }
);
