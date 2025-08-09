
'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a 7-day content plan.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { POST_TYPES, type Framework, type DailyPlan } from '@/lib/types';


const DailyPlanSchema = z.object({
  day: z.string().describe("The day of the week, e.g., 'Monday'"),
  prompt: z.string().describe("The detailed, specific, and creative post idea for the content writer AI."),
});

// Define the input schema
const GenerateWeeklyContentPlanInputSchema = z.object({
  weeklyTheme: z.string().describe('The overarching theme or goal for the week.'),
  keyTalkingPoints: z.string().describe('Key talking points or keywords to be included in the content.'),
  dailyFramework: z.record(z.string(), z.object({
    type: z.string(),
    subType: z.string(),
  })).describe('A framework defining the content type and subtype for each day of the week.'),
});
export type GenerateWeeklyContentPlanInput = z.infer<typeof GenerateWeeklyContentPlanInputSchema>;

// Define the output schema
const GenerateWeeklyContentPlanOutputSchema = z.array(DailyPlanSchema);
export type GenerateWeeklyContentPlanOutput = z.infer<typeof GenerateWeeklyContentPlanOutputSchema>;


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

// Exported wrapper function
export async function generateWeeklyContentPlan(input: GenerateWeeklyContentPlanInput): Promise<GenerateWeeklyContentPlanOutput> {
  const result = await generateWeeklyContentPlanFlow(input);
  
  if (!result) {
    throw new Error("The AI returned an empty response. This might be due to a content safety filter or an issue with the prompt. Please try modifying your input.");
  }

  try {
    // The model sometimes returns a markdown block with JSON.
    const cleanedJson = result.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedJson);
  } catch (e) {
    console.error("Failed to parse AI response:", e, "Raw response was:", result);
    throw new Error("The AI returned an invalid JSON response. Please try again.");
  }
}

const generateWeeklyContentPlanPrompt = ai.definePrompt({
  name: 'generateWeeklyContentPlanPrompt',
  input: { schema: z.object({ ...GenerateWeeklyContentPlanInputSchema.shape, frameworkDetails: z.string() }) },
  output: { schema: z.string() }, // Output raw string for manual parsing
  prompt: `You are an expert marketing strategist AI. Your task is to generate creative and actionable social media post ideas.
The user's AI content writer already knows their brand voice, tone, and business details, so DO NOT mention those.
Focus exclusively on the *content* of the posts.

**Overall Weekly Strategy:**
- **Main Goal/Theme:** {{{weeklyTheme}}}
- **Key Talking Points to Include:** {{{keyTalkingPoints}}}

**User's 7-Day Marketing Framework:**
{{{frameworkDetails}}}

**YOUR TASK:**
Based on the strategy and framework above, generate a 7-day content plan.
For each day, provide a detailed, specific, and creative prompt for the content writer AI.

**Output Format Requirement:**
You MUST respond with a valid JSON array of objects. Each object in the array must represent a day and have two keys: "day" (string, e.g., "Monday") and "prompt" (string, the detailed post idea).

Example JSON output format:
[
  {
    "day": "Monday",
    "prompt": "Create a 'This or That' Instagram story poll related to our industry. The options should be fun and subtly connected to our product's main benefit."
  },
  {
    "day": "Tuesday",
    "prompt": "Write a short, impactful post sharing one of our core company values. Start with a relatable anecdote and connect it back to why we do what we do."
  }
]
`
});

// Define the flow
const generateWeeklyContentPlanFlow = ai.defineFlow(
  {
    name: 'generateWeeklyContentPlanFlow',
    inputSchema: GenerateWeeklyContentPlanInputSchema,
    outputSchema: z.string().nullable(),
  },
  async (input) => {
    const frameworkDetails = getFrameworkDetails(input.dailyFramework as Framework);
    const { output } = await generateWeeklyContentPlanPrompt({
        ...input,
        frameworkDetails,
    });
    return output;
  }
);
