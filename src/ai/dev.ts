
import { config } from 'dotenv';
config();

import '@/ai/firebase-admin'; // Initialize Firebase Admin SDK early
import '@/ai/flows/mecha-soul-bot-design.ts';
import '@/ai/flows/pilot-generation-flow.ts';
import '@/ai/flows/pilot-voice-lines-flow.ts'; 
import '@/ai/flows/theme-generation-flow.ts';
import '@/ai/flows/custom-voice-lines.ts';
import '@/ai/flows/battle-animation-flow.ts';
import '@/ai/flows/arena-battle-flow.ts';
import '@/ai/flows/image-to-video-flow.ts';
