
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
If a user is asking for help, guide them to the relevant section of the app (e.g., "You can create a new Mecha in the Forge!").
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
