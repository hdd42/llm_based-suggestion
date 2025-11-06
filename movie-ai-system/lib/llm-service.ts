/**
 * LLM Service Layer
 * Handles model switching, API calls, and response streaming
 */

import OpenAI from 'openai';
import type { ModelConfig, PromptStrategy } from './types';

// Model configurations
export const MODELS: Record<string, ModelConfig> = {
  'gpt-4o-mini': {
    name: 'gpt-4o-mini',
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY || '',
    maxTokens: 4000,
  },
  'gpt-4o': {
    name: 'gpt-4o',
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY || '',
    maxTokens: 4000,
  },
  'qwen': {
    name: 'qwen',
    provider: 'openai-compatible',
    baseURL: process.env.ALTERNATIVE_MODEL_BASE_URL || '',
    apiKey: process.env.ALTERNATIVE_MODEL_API_KEY || '',
    maxTokens: 4000,
  },
};

/**
 * Get OpenAI client for a specific model
 */
export function getOpenAIClient(modelName: string): OpenAI {
  const config = MODELS[modelName];

  if (!config) {
    throw new Error(`Unknown model: ${modelName}`);
  }

  if (!config.apiKey) {
    throw new Error(`API key not configured for model: ${modelName}`);
  }

  const clientConfig: any = {
    apiKey: config.apiKey,
  };

  // For OpenAI-compatible endpoints (like Qwen)
  if (config.provider === 'openai-compatible' && config.baseURL) {
    clientConfig.baseURL = config.baseURL;
  }

  return new OpenAI(clientConfig);
}

/**
 * Call LLM with metrics tracking
 * Returns response content, tokens, and timing metrics
 */
export async function callLLM(params: {
  model: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  jsonSchema?: any; // For structured outputs
}): Promise<{
  content: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  timeToFirstToken: number;
  totalLatency: number;
}> {
  const { model, prompt, systemPrompt, temperature = 0.7, maxTokens, jsonSchema } = params;

  const client = getOpenAIClient(model);
  const config = MODELS[model];

  const startTime = Date.now();
  let firstTokenTime = 0;
  let hasReceivedFirstToken = false;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }

  messages.push({ role: 'user', content: prompt });

  // Base parameters for the request
  const baseParams = {
    model: config.name,
    messages,
    temperature,
    max_tokens: maxTokens || config.maxTokens,
  };

  let fullContent = '';
  let promptTokens = 0;
  let completionTokens = 0;

  // Handle streaming vs non-streaming responses based on whether we need structured outputs
  if (jsonSchema) {
    // Non-streaming response (for structured outputs)
    // Structured outputs don't support streaming
    const response = await client.chat.completions.create({
      ...baseParams,
      response_format: {
        type: 'json_schema',
        json_schema: jsonSchema,
      },
      stream: false,
    });

    firstTokenTime = Date.now(); // Mark as received immediately for non-streaming
    fullContent = response.choices[0]?.message?.content || '';

    if (response.usage) {
      promptTokens = response.usage.prompt_tokens;
      completionTokens = response.usage.completion_tokens;
    }
  } else {
    // Stream the response to measure TTFT
    const stream = await client.chat.completions.create({
      ...baseParams,
      stream: true,
    });

    for await (const chunk of stream) {
      // Measure time to first token
      if (!hasReceivedFirstToken && chunk.choices[0]?.delta?.content) {
        firstTokenTime = Date.now();
        hasReceivedFirstToken = true;
      }

      // Accumulate content
      const content = chunk.choices[0]?.delta?.content || '';
      fullContent += content;

      // Get usage stats (usually in the last chunk)
      if (chunk.usage) {
        promptTokens = chunk.usage.prompt_tokens;
        completionTokens = chunk.usage.completion_tokens;
      }
    }
  }

  const endTime = Date.now();

  // Estimate tokens if not provided (rough estimate: 1 token ~= 4 characters)
  if (promptTokens === 0) {
    promptTokens = Math.ceil((systemPrompt?.length || 0 + prompt.length) / 4);
  }
  if (completionTokens === 0) {
    completionTokens = Math.ceil(fullContent.length / 4);
  }

  return {
    content: fullContent,
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    timeToFirstToken: firstTokenTime ? firstTokenTime - startTime : 0,
    totalLatency: endTime - startTime,
  };
}

/**
 * Estimate cost based on model and token usage
 * Prices are approximate as of 2024
 */
export function estimateCost(model: string, promptTokens: number, completionTokens: number): number {
  // Prices per 1M tokens (USD)
  const pricing: Record<string, { input: number; output: number }> = {
    'gpt-4o-mini': { input: 0.15, output: 0.6 },
    'gpt-4o': { input: 2.5, output: 10.0 },
    qwen: { input: 0.1, output: 0.4 }, // Approximate
  };

  const modelPricing = pricing[model] || pricing['gpt-4o-mini'];

  const inputCost = (promptTokens / 1_000_000) * modelPricing.input;
  const outputCost = (completionTokens / 1_000_000) * modelPricing.output;

  return inputCost + outputCost;
}

/**
 * Test model availability
 */
export async function testModel(modelName: string): Promise<{
  available: boolean;
  error?: string;
  latency?: number;
}> {
  try {
    const startTime = Date.now();

    const result = await callLLM({
      model: modelName,
      prompt: 'Say "OK" if you can read this.',
      temperature: 0,
      maxTokens: 10,
    });

    const latency = Date.now() - startTime;

    return {
      available: true,
      latency,
    };
  } catch (error) {
    return {
      available: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
