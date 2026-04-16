import OpenAI from 'openai';

export const openRouterClient = new OpenAI({
  baseURL: process.env.OPENROUTER_BASE_URL,
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const openRouterModel: string = process.env.OPENROUTER_MODEL ?? '';
