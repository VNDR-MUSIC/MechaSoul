
import { config } from 'dotenv';
config();

import '@/ai/firebase-admin'; // Initialize Firebase Admin SDK early
import '@/ai/flows/custom-voice-lines.ts';
import '@/ai/flows/mecha-soul-bot-design.ts';
import '@/ai/flows/pilot-generation-flow.ts';
import '@/ai/flows/pilot-voice-lines-flow.ts'; 
import '@/ai/flows/google-tts-helpers.ts';
import '@/ai/flows/mecha-soul-chat-flow.ts';
import '@/ai/flows/theme-generation-flow.ts';
import '@/ai/flows/mecha-video-flow.ts';
