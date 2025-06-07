
import { config } from 'dotenv';
config();

import '@/ai/flows/custom-voice-lines.ts';
import '@/ai/flows/mecha-soul-bot-design.ts';
import '@/ai/flows/pilot-generation-flow.ts';
import '@/ai/flows/pilot-voice-lines-flow.ts'; 
import '@/ai/flows/elevenlabs-helpers.ts'; // Added for visibility in dev UI if needed, though not strictly necessary to import helpers here.
