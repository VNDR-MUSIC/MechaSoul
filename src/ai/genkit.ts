
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

const googleAiApiKey = process.env.GENAI_API_KEY;

// Log to see if the key is being picked up, but only in non-production environments
// and only if running in Node.js (to avoid client-side exposure if this file were ever bundled differently)
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  if (googleAiApiKey) {
    console.log('[GENKIT_CONFIG] Using GENAI_API_KEY for Google AI plugin.');
  } else {
    console.log('[GENKIT_CONFIG] GENAI_API_KEY not found. Google AI plugin will attempt Application Default Credentials or GOOGLE_API_KEY environment variable.');
  }
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !googleAiApiKey && !process.env.GOOGLE_API_KEY) {
    console.warn('[GENKIT_CONFIG] Critical: Neither GENAI_API_KEY, GOOGLE_API_KEY, nor GOOGLE_APPLICATION_CREDENTIALS are set. Google AI services are likely to fail.');
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.log(`[GENKIT_CONFIG] GOOGLE_APPLICATION_CREDENTIALS is set to: ${process.env.GOOGLE_APPLICATION_CREDENTIALS}`);
  }
  if (process.env.GOOGLE_API_KEY && !googleAiApiKey) {
    console.log(`[GENKIT_CONFIG] GOOGLE_API_KEY is set and will be used by the plugin if GENAI_API_KEY is not explicitly passed via config.`);
  }
}


export const ai = genkit({
  plugins: [
    // If googleAiApiKey (from GENAI_API_KEY) is present, pass it in the config.
    // Otherwise, call googleAI() without config, allowing it to use ADC or GOOGLE_API_KEY.
    googleAI(googleAiApiKey ? { apiKey: googleAiApiKey } : undefined),
  ],
  // This model is a general default suggestion for Genkit tooling if no other model is specified.
  // Specific flows or generate calls will often define their own model (e.g., image generation).
  model: 'googleai/gemini-2.0-flash', 
});
