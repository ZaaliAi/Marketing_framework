import { config } from 'dotenv';
config();

import '@/ai/flows/regenerate-daily-content.ts';
import '@/ai/flows/generate-weekly-content-plan.ts';