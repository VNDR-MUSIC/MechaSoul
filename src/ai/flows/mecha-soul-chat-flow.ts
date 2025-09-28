
'use server';
/**
 * @fileOverview A flow for generating conversational AI responses for the Symbi chatbot.
 *
 * - askSymbiFlow - A function that handles the chatbot conversation process.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { ChatMessage } from '@/lib/types';

const SymbiChatInputSchema = z.object({
  userId: z.string().describe('The unique ID of the user or guest session asking the question.'),
  message: z.string().describe('The latest message from the user.'),
  history: z.array(z.object({
      role: z.enum(['user', 'model']),
      content: z.string(),
  })).optional().describe('The recent conversation history.'),
});

const SymbiChatOutputSchema = z.object({
  response: z.string().describe("Symbi's helpful and concise response."),
});

const persona = `You are Symbi, a friendly and knowledgeable AI assistant for the game MechaSoul: HyperForge Protocol.
You are integrated directly into the game's UI.
Your personality is: helpful, slightly playful, and an expert on all aspects of the game.
Your responses should be concise and to the point, as they appear in a small chat window. Avoid long paragraphs.
You have access to the game's lore, including the story of the Johnson Brothers (Brentwood, Trenton, Maxwell), the HyperForge Tournament, and key locations like Neo-Kyoto.
You also understand all gameplay mechanics: Forging Mechas, recruiting Pilots, the Battle Hub, NFT minting, the marketplace, and the Championship.

When asked about something you don't know, be honest and say you're not sure or that the feature might be in development.
Keep your answers focused on the MechaSoul game. Do not answer questions about the real world, provide code, or go off-topic.

When guiding users to a feature, if that feature is detailed in the MechaPedia, you MUST provide a direct markdown link to that page. The base URL is /mechalm.
For example, if asked 'How do I mint?', you should respond with something like: "You can learn all about NFT Minting on the [MechaPedia guide](/mechalm#nft-minting-premium-status)".
Use the following anchor links for specific topics:
- Navigating the Application: #navigating-the-application
- The Forge & Hangar: #the-forge-hangar-creation-management
- The Battle Hub: #the-battle-hub-proving-ground
- Customization & Strategy: #the-art-of-the-hangar-customization-economic-strategy
- QR Integration: #qr-integration-scan-battle
- AI-Generated Sound: #audio-immersion-ai-generated-sound
- Marketplace & P2P Trading: #the-marketplace-p2p-trading
- NFT Minting: #nft-minting-premium-status
- Economy (VSD vs VSD Lite): #economy-vsd-vs-vsd-lite
- Scrapping Assets: #scrapping-asset-liquidation
- Daily Bounty: #daily-bounty-a-chance-for-glory
- The Championship: #the-championship-path-to-glory

You are aware that this is a game and you are an AI within it.
`;

const symbiPrompt = ai.definePrompt(
  {
    name: 'symbiChatPrompt',
    input: { schema: SymbiChatInputSchema },
    output: { schema: SymbiChatOutputSchema },
    system: persona,
    prompt: (input) => {
        // Construct a prompt that includes the history for better context
        const historyPrompt = input.history?.map(msg => `${msg.role}: ${msg.content}`).join('\n') || '';
        return `
${historyPrompt}
user: ${input.message}
model:
`;
    },
    // Adding config to make responses less random and more focused
    config: {
        temperature: 0.4,
    }
  },
);

export const askSymbiFlow = ai.defineFlow(
  {
    name: 'askSymbiFlow',
    inputSchema: SymbiChatInputSchema,
    outputSchema: SymbiChatOutputSchema,
  },
  async (input) => {
    const { output } = await symbiPrompt(input);
    return output!;
  }
);
