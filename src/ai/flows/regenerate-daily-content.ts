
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
  })).describe('A framework defining the content type and subtype for each post.'), // Changed from each day of the week
  labelToRegenerate: z.string().describe('The label for the post for which to regenerate content.'), // Changed from dayToRegenerate
  currentPlan: z.array(z.object({
    label: z.string(), // Changed from day
    prompt: z.string(),
  })).describe("The current 7-post content plan.") // Changed from 7-day
});
export type RegenerateDailyContentInput = z.infer<typeof RegenerateDailyContentInputSchema>;

const RegenerateDailyContentOutputSchema = z.string();
export type RegenerateDailyContentOutput = z.infer<typeof RegenerateDailyContentOutputSchema>;


function getFrameworkDetails(framework: Framework) {
    return Object.entries(framework).map(([label, selection]) => {
        const postType = POST_TYPES.find(p => p.id === selection.type);
        let detail = `- ${label}: ${postType?.name || 'Not Selected'}`;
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
    labelToRegenerate: z.string(), // Changed from dayToRegenerate
    otherPostsPlan: z.string(), // Changed from otherDaysPlan
  })},
  output: { schema: z.string() },
  prompt: `{{{basePrompt}}}

**REGENERATION TASK:**
Your previous suggestion for **{{{labelToRegenerate}}}** was not ideal. Please generate a NEW, creative, and specific post idea just for **{{{labelToRegenerate}}}**. // Changed from dayToRegenerate
Make sure it aligns with the weekly theme and framework, and complements the plan for the other posts:
{{{otherPostsPlan}}}

Provide ONLY the new post idea for {{{labelToRegenerate}}} as a single string.
`
});

const regenerateDailyContentFlow = ai.defineFlow(
  {
    name: 'regenerateDailyContentFlow',
    inputSchema: RegenerateDailyContentInputSchema,
    outputSchema: z.string().nullable(),
  },
  async ({ weeklyTheme, keyTalkingPoints, dailyFramework, labelToRegenerate, currentPlan }) => {
    
    const frameworkDetails = getFrameworkDetails(dailyFramework as Framework);
    const basePrompt = `
You are an expert marketing strategist AI. Your task is to generate creative and actionable social media post ideas.
The user's AI content writer already knows their brand voice, tone, and business details, so DO NOT mention those.
Focus exclusively on the *content* of the posts.

**Overall Weekly Strategy:**
- **Main Goal/Theme:** ${weeklyTheme}
- **Key Talking Points to Include:** ${keyTalkingPoints || 'None specified'}

**User's 7-Post Marketing Framework:**
${frameworkDetails}
`;

    const otherPostsPlan = currentPlan
        .filter(p => p.label !== labelToRegenerate)
        .map(p => `_On ${p.label}, the plan is:_ ${p.prompt}`)
        .join('\n');

    const { output } = await regenerateDailyContentPrompt({
        basePrompt,
        labelToRegenerate,
        otherPostsPlan,
    });
    return output;
  }
);
