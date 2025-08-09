
'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a 7-day content plan.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { POST_TYPES, type Framework, type DailyPlan } from '@/lib/types';


const DailyPlanSchema = z.object({
  label: z.string().describe("The label for the post, e.g., 'Post 1'"), // Changed from day
  prompt: z.string().describe("The detailed, specific, and creative post idea for the content writer AI."),
});

// Define the input schema
const GenerateWeeklyContentPlanInputSchema = z.object({
  weeklyTheme: z.string().describe('The overarching theme or goal for the week.'),
  keyTalkingPoints: z.string().describe('Key talking points or keywords to be included in the content.'),
  dailyFramework: z.record(z.string(), z.object({
    type: z.string(),
    subType: z.string(),
  })).describe('A framework defining the content type and subtype for each post.'), // Changed from each day of the week
});
export type GenerateWeeklyContentPlanInput = z.infer<typeof GenerateWeeklyContentPlanInputSchema>;

// Define the output schema
const GenerateWeeklyContentPlanOutputSchema = z.array(DailyPlanSchema);
export type GenerateWeeklyContentPlanOutput = z.infer<typeof GenerateWeeklyContentPlanOutputSchema>;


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

// Exported wrapper function
export async function generateWeeklyContentPlan(input: GenerateWeeklyContentPlanInput): Promise<GenerateWeeklyContentPlanOutput> {
  const result = await generateWeeklyContentPlanFlow(input);
  
  if (!result) {
    throw new Error("The AI returned an empty response. This might be due to a content safety filter or an issue with the prompt. Please try modifying your input.");
  }

  // Genkit automatically parses JSON when output schema is z.any() and AI returns valid JSON.
  // No need for result.replace() or JSON.parse() here.
  return result as GenerateWeeklyContentPlanOutput;
}

const generateWeeklyContentPlanPrompt = ai.definePrompt({
  name: 'generateWeeklyContentPlanPrompt',
  input: { schema: z.object({ ...GenerateWeeklyContentPlanInputSchema.shape, frameworkDetails: z.string() }) },
  output: { schema: z.any() }, // Output raw string for manual parsing
  prompt: `You are an expert marketing strategist AI. Your task is to generate creative and actionable social media post ideas.
The user's AI content writer already knows their brand voice, tone, and business details, so DO NOT mention those.
Focus exclusively on the *content* of the posts.

**Overall Weekly Strategy:**
- **Main Goal/Theme:** {{{weeklyTheme}}}
- **Key Talking Points to Include:** {{{keyTalkingPoints}}}

**User's 7-Post Marketing Framework:**
{{{frameworkDetails}}}

**YOUR TASK:**
Based on the strategy and framework above, generate a 7-post content plan.
For each post, provide a detailed, specific, and creative prompt for the content writer AI.

**Output Format Requirement:**
You MUST respond with a valid JSON array of objects. Each object in the array must represent a post and have two keys: "label" (string, e.g., "Post 1") and "prompt" (string, the detailed post idea).

Example JSON output format:
[
  {
    "label": "Post 1",
    "prompt": "Create a 'This or That' Instagram story poll related to our industry. The options should be fun and subtly connected to our product's main benefit."
  },
  {
    "label": "Post 2",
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
    outputSchema: z.any(),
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
