'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a 7-day content plan based on a weekly strategy and daily framework.
 *
 * - generateWeeklyContentPlan - An async function that calls the generateWeeklyContentPlanFlow with the input and returns the output.
 * - GenerateWeeklyContentPlanInput - The input type for the generateWeeklyContentPlan function.
 * - GenerateWeeklyContentPlanOutput - The return type for the generateWeeklyContentPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const GenerateWeeklyContentPlanInputSchema = z.object({
  weeklyTheme: z.string().describe('The overarching theme or goal for the week.'),
  keyTalkingPoints: z.string().describe('Key talking points or keywords to be included in the content.'),
  dailyFramework: z.record(z.string(), z.object({
    postType: z.string().describe('The type of content for the day (e.g., blog post, social media update).'),
    subType: z.string().describe('The specific subtype of content (e.g., tutorial, announcement).'),
  })).describe('A framework defining the content type and subtype for each day of the week.'),
});
export type GenerateWeeklyContentPlanInput = z.infer<typeof GenerateWeeklyContentPlanInputSchema>;

// Define the output schema
const GenerateWeeklyContentPlanOutputSchema = z.record(z.string(), z.object({
  contentIdea: z.string().describe('The generated content idea for the day.'),
})).describe('A 7-day content plan with content ideas for each day.');
export type GenerateWeeklyContentPlanOutput = z.infer<typeof GenerateWeeklyContentPlanOutputSchema>;

// Exported wrapper function
export async function generateWeeklyContentPlan(input: GenerateWeeklyContentPlanInput): Promise<GenerateWeeklyContentPlanOutput> {
  return generateWeeklyContentPlanFlow(input);
}

// Define the prompt
const generateWeeklyContentPlanPrompt = ai.definePrompt({
  name: 'generateWeeklyContentPlanPrompt',
  input: {schema: GenerateWeeklyContentPlanInputSchema},
  output: {schema: GenerateWeeklyContentPlanOutputSchema},
  prompt: `You are an expert content creator. Based on the weekly theme, key talking points, and daily content framework, generate a 7-day content plan with unique content ideas for each day.

Weekly Theme: {{{weeklyTheme}}}
Key Talking Points: {{{keyTalkingPoints}}}

Daily Content Framework:
{{#each dailyFramework}}
  {{@key}}: Post Type - {{this.postType}}, Subtype - {{this.subType}}
{{/each}}

7-Day Content Plan:
`,
});

// Define the flow
const generateWeeklyContentPlanFlow = ai.defineFlow(
  {
    name: 'generateWeeklyContentPlanFlow',
    inputSchema: GenerateWeeklyContentPlanInputSchema,
    outputSchema: GenerateWeeklyContentPlanOutputSchema,
  },
  async input => {
    const {output} = await generateWeeklyContentPlanPrompt(input);
    return output!;
  }
);
