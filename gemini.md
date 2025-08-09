1. Project Overview
Project Name: Strategic Content Planner

Description: This project is a standalone, single-page web application built with React. It functions as a "session-only" tool that allows users to define a weekly marketing strategy and use the Gemini API to generate a detailed 7-day content plan. The application does not require a backend database or user authentication; all state is managed within the browser session.

Core Functionality:

Users input a "Weekly Theme" and "Key Talking Points."

Users select a post type and an optional sub-type for each day of the week.

The app calls the Gemini API to generate a 7-day content plan based on user inputs.

The app displays the plan and allows users to regenerate ideas for individual days.

The final plan can be copied to the clipboard.

2. Technical Stack
- **Framework:** Next.js (React)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, Radix UI (for UI components)
- **AI Integration:** Genkit with Google AI (specifically `googleai/gemini-2.0-flash` model)
- **Form Management:** React Hook Form with Zod for validation
- **Date Handling:** `date-fns`, `react-day-picker`
- **Charting:** `recharts`
- **Icons:** `lucide-react`
- **Environment Variables:** `dotenv`
- **Server Actions:** Used for AI calls (`generatePlanAction`, `regenerateDayAction`)
- **Firebase:** Not used in this project.

3. Development & Build Commands
- `npm run dev`: Starts the Next.js development server on `localhost:9002` with Turbopack.
- `npm run genkit:dev`: Starts the Genkit development server for AI flows.
- `npm run genkit:watch`: Starts the Genkit development server with watch mode.
- `npm run build`: Creates a production build of the Next.js application.
- `npm run start`: Starts the Next.js production server.
- `npm run lint`: Runs Next.js linting.
- `npm run typecheck`: Runs TypeScript type checking (`tsc --noEmit`).

4. AI Integration Details
The project leverages Genkit to interact with the Google Gemini API. Two primary AI flows are defined:

- **`generate-weekly-content-plan.ts`:**
    - **Purpose:** Generates the initial 7-day content plan.
    - **Input:** Weekly theme, key talking points, and a daily content framework (type and subtype for each day).
    - **Output:** A JSON array containing objects with `day` and `prompt` (the detailed post idea for the content writer AI).
    - **Prompting:** The AI is instructed to act as an "expert marketing strategist" and to focus solely on content, adhering to a strict JSON output format.

- **`regenerate-daily-content.ts`:**
    - **Purpose:** Regenerates a single day's content idea within an existing plan.
    - **Input:** Full context of the weekly strategy and framework, the specific day to regenerate, and the current content plan for other days.
    - **Output:** A single string representing the new post idea for the specified day.
    - **Prompting:** The AI is provided with the overall context and the content of the other days to ensure the regenerated idea is complementary and aligned.
