# **App Name**: Marketing Framework

## Core Features:

- Anonymous Authentication: Sign in the user anonymously via Firebase.
- Strategy Input: Define the weekly content strategy, including the weekly theme or goal, and the key talking points/keywords. Saved to Firestore.
- Daily Content Framework: Specify the daily post types and subtypes for each day of the week. Saved to Firestore.
- AI Content Generation: Generate a 7-day content plan using the Gemini API based on the defined weekly strategy and daily framework, by providing the LLM with access to Firestore to act as a tool to accomplish the task.
- Regenerate Daily Content: Allow users to regenerate content for a single day to create variants using the Gemini API based on the current plan, by providing the LLM with access to Firestore to act as a tool to accomplish the task.
- Content Copy: Enable users to copy the entire 7-day content plan to their clipboard.
- Persistent Storage: Utilize Firestore to save all application user data

## Style Guidelines:

- Primary color: A muted purple (#A088B4) to reflect both creativity and strategic thinking.
- Background color: Very light purple (#F3F0F7), close to white.
- Accent color: A contrasting teal (#30B5AA) for interactive elements like buttons.
- Headline font: 'Space Grotesk' (sans-serif) for a tech-forward yet accessible feel.
- Body font: 'Inter' (sans-serif) for readability and modern aesthetic.
- Use a consistent set of modern icons from a library like FontAwesome or Material Icons to visually represent content types and actions.
- Use a responsive layout to adapt the application to various screen sizes. The primary content area is centered, and daily cards stack vertically on mobile devices.