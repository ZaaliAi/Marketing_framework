'use server';
/**
 * @fileOverview Regenerates content for a single day based on the current plan.
 *
 * - regenerateDailyContent - A function that handles the content regeneration process for a specific day.
 * - RegenerateDailyContentInput - The input type for the regenerateDailyContent function.
 * - RegenerateDailyContentOutput - The return type for the regenerateDailyContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RegenerateDailyContentInputSchema = z.object({
  weeklyTheme: z.string().describe('The weekly theme or goal for the content plan.'),
  keyTalkingPoints: z.string().describe('The key talking points or keywords for the week.'),
  dayOfWeek: z.string().describe('The day of the week for which to regenerate content.'),
  postType: z.string().describe('The type of content post for the day (e.g., image, text, video).'),
  postSubtype: z.string().describe('The subtype of content post for the day (e.g., quote, question, tutorial).'),
  existingContent: z.string().describe('The existing content for the day that needs to be regenerated.'),
});
export type RegenerateDailyContentInput = z.infer<typeof RegenerateDailyContentInputSchema>;

const RegenerateDailyContentOutputSchema = z.object({
  regeneratedContent: z.string().describe('The newly generated content for the specified day.'),
});
export type RegenerateDailyContentOutput = z.infer<typeof RegenerateDailyContentOutputSchema>;

export async function regenerateDailyContent(input: RegenerateDailyContentInput): Promise<RegenerateDailyContentOutput> {
  return regenerateDailyContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'regenerateDailyContentPrompt',
  input: {schema: RegenerateDailyContentInputSchema},
  output: {schema: RegenerateDailyContentOutputSchema},
  prompt: `You are a content creator tasked with regenerating content for a specific day of the week based on a weekly content strategy.

Weekly Theme: {{{weeklyTheme}}}
Key Talking Points: {{{keyTalkingPoints}}}
Day of the Week: {{{dayOfWeek}}}
Post Type: {{{postType}}}
Post Subtype: {{{postSubtype}}}
Existing Content: {{{existingContent}}}

Regenerate the content for the specified day, creating a variant of the existing content while adhering to the weekly theme and key talking points. Ensure the regenerated content is appropriate for the specified post type and subtype.

Regenerated Content:`,
});

const regenerateDailyContentFlow = ai.defineFlow(
  {
    name: 'regenerateDailyContentFlow',
    inputSchema: RegenerateDailyContentInputSchema,
    outputSchema: RegenerateDailyContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
