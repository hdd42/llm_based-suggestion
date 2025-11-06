/**
 * Movie Recommendation Service
 * Implements Chain-of-Thought, ReAct, RAG, and Hybrid strategies
 */

import { callLLM, estimateCost } from './llm-service';
import { retrieveRAGContext, queryMoviesByCriteria } from './rag-service';
import {
  generateChainOfThoughtPrompt,
  generateReActPrompt,
  generateRAGPrompt,
  generateHybridPrompt,
} from './recommendation-prompts';
import {
  chainOfThoughtSchema,
  reactRecommendationSchema,
  ragRecommendationSchema,
  hybridRecommendationSchema,
} from './recommendation-schemas';
import { getDatabase } from './db';
import { saveMetrics } from './enrichment-service';
import type {
  RecommendationRequest,
  RecommendationResponse,
  MovieRecommendation,
  ReasoningStep,
  UserProfile,
  EnrichedMovie,
  LLMMetrics,
} from './types';

/**
 * Main recommendation function
 */
export async function getRecommendations(
  request: RecommendationRequest
): Promise<RecommendationResponse> {
  const startTime = Date.now();

  try {
    switch (request.strategy) {
      case 'chain-of-thought':
        return await getChainOfThoughtRecommendations(request, startTime);

      case 'react':
        return await getReActRecommendations(request, startTime);

      case 'rag':
        return await getRAGRecommendations(request, startTime);

      case 'hybrid':
        return await getHybridRecommendations(request, startTime);

      default:
        throw new Error(`Unknown strategy: ${request.strategy}`);
    }
  } catch (error) {
    return {
      success: false,
      recommendations: [],
      strategy: request.strategy,
      processingTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Chain-of-Thought recommendations
 */
async function getChainOfThoughtRecommendations(
  request: RecommendationRequest,
  startTime: number
): Promise<RecommendationResponse> {
  const userProfile = request.userId ? getUserProfile(request.userId) : null;
  const selectedModel = request.model || 'gpt-4o-mini';

  const { systemPrompt, userPrompt } = generateChainOfThoughtPrompt(request, userProfile);

  const response = await callLLM({
    model: selectedModel,
    prompt: userPrompt,
    systemPrompt,
    temperature: 0.7,
    jsonSchema: chainOfThoughtSchema, // Use structured output
  });

  // Track metrics
  const metrics: LLMMetrics = {
    movieId: null, // General recommendation, not movie-specific
    model: selectedModel,
    strategy: 'chain-of-thought',
    attribute: 'recommendation',
    start_time: new Date(startTime).toISOString(),
    time_to_first_token_ms: response.timeToFirstToken || null,
    total_latency_ms: Date.now() - startTime,
    prompt_tokens: response.promptTokens || 0,
    completion_tokens: response.completionTokens || 0,
    total_tokens: response.totalTokens || 0,
    success: true,
    error_message: null,
    output_value: response.content.substring(0, 500), // Truncate for storage
    estimated_cost_usd: estimateCost(selectedModel, response.promptTokens || 0, response.completionTokens || 0),
  };
  saveMetrics(metrics);

  // Parse JSON directly (guaranteed valid by structured outputs)
  const parsed = JSON.parse(response.content);
  const enrichedRecommendations = await enrichRecommendationsWithMovieData(parsed.recommendations);

  return {
    success: true,
    recommendations: enrichedRecommendations,
    reasoning: parsed.reasoning,
    strategy: 'chain-of-thought',
    model: selectedModel,
    processingTime: Date.now() - startTime,
  };
}

/**
 * ReAct recommendations (iterative)
 */
async function getReActRecommendations(
  request: RecommendationRequest,
  startTime: number
): Promise<RecommendationResponse> {
  const userProfile = request.userId ? getUserProfile(request.userId) : null;
  const selectedModel = request.model || 'gpt-4o-mini';
  const reasoningSteps: ReasoningStep[] = [];
  const maxIterations = 3;

  let previousObservations = '';

  for (let i = 1; i <= maxIterations; i++) {
    const { systemPrompt, userPrompt } = generateReActPrompt(
      request,
      userProfile,
      i,
      previousObservations
    );

    const response = await callLLM({
      model: selectedModel,
      prompt: userPrompt,
      systemPrompt,
      temperature: 0.7,
    });

    // Parse Think/Act/Recommend
    const content = response.content;

    if (content.includes('THINK:')) {
      const thinkMatch = content.match(/THINK:\s*(.+?)(?=ACT:|RECOMMEND:|$)/s);
      if (thinkMatch) {
        reasoningSteps.push({
          step: i,
          type: 'think',
          content: thinkMatch[1].trim(),
        });
      }
    }

    if (content.includes('ACT:')) {
      const actMatch = content.match(/ACT:\s*(.+?)(?=OBSERVE:|RECOMMEND:|$)/s);
      if (actMatch) {
        const action = actMatch[1].trim();
        reasoningSteps.push({
          step: i,
          type: 'act',
          content: action,
        });

        // Execute the action (query database)
        const queryResults = executeReActAction(action);
        previousObservations += `\nIteration ${i} Results: ${queryResults}\n`;

        reasoningSteps.push({
          step: i,
          type: 'observe',
          content: queryResults,
        });
      }
    }

    if (content.includes('RECOMMEND:')) {
      // Track metrics for the final iteration
      const metrics: LLMMetrics = {
        movieId: null,
        model: selectedModel,
        strategy: 'react',
        attribute: 'recommendation',
        start_time: new Date(startTime).toISOString(),
        time_to_first_token_ms: response.timeToFirstToken || null,
        total_latency_ms: Date.now() - startTime,
        prompt_tokens: response.promptTokens || 0,
        completion_tokens: response.completionTokens || 0,
        total_tokens: response.totalTokens || 0,
        success: true,
        error_message: null,
        output_value: content.substring(0, 500),
        estimated_cost_usd: estimateCost(selectedModel, response.promptTokens || 0, response.completionTokens || 0),
      };
      saveMetrics(metrics);

      // Final recommendations
      const parsed = parseRecommendationResponse(content);
      const enrichedRecommendations = await enrichRecommendationsWithMovieData(parsed.recommendations);

      return {
        success: true,
        recommendations: enrichedRecommendations,
        reasoning: reasoningSteps,
        strategy: 'react',
        model: selectedModel,
        processingTime: Date.now() - startTime,
      };
    }
  }

  // Fallback if no RECOMMEND found
  return {
    success: false,
    recommendations: [],
    reasoning: reasoningSteps,
    strategy: 'react',
    model: selectedModel,
    processingTime: Date.now() - startTime,
    error: 'Max iterations reached without recommendations',
  };
}

/**
 * RAG recommendations
 */
async function getRAGRecommendations(
  request: RecommendationRequest,
  startTime: number
): Promise<RecommendationResponse> {
  if (!request.userId) {
    throw new Error('RAG strategy requires a user ID');
  }

  const selectedModel = request.model || 'gpt-4o-mini';
  const { userProfile, userHistory, similarMovies } = retrieveRAGContext(request.userId, 10);

  const { systemPrompt, userPrompt } = generateRAGPrompt(
    request,
    userProfile,
    userHistory,
    similarMovies
  );

  const response = await callLLM({
    model: selectedModel,
    prompt: userPrompt,
    systemPrompt,
    temperature: 0.6,
    jsonSchema: ragRecommendationSchema, // Use structured output
  });

  // Track metrics
  const metrics: LLMMetrics = {
    movieId: null,
    model: selectedModel,
    strategy: 'rag',
    attribute: 'recommendation',
    start_time: new Date(startTime).toISOString(),
    time_to_first_token_ms: response.timeToFirstToken || null,
    total_latency_ms: Date.now() - startTime,
    prompt_tokens: response.promptTokens || 0,
    completion_tokens: response.completionTokens || 0,
    total_tokens: response.totalTokens || 0,
    success: true,
    error_message: null,
    output_value: response.content.substring(0, 500),
    estimated_cost_usd: estimateCost(selectedModel, response.promptTokens || 0, response.completionTokens || 0),
  };
  saveMetrics(metrics);

  // Parse JSON directly (guaranteed valid by structured outputs)
  const parsed = JSON.parse(response.content);
  const enrichedRecommendations = await enrichRecommendationsWithMovieData(parsed.recommendations);

  return {
    success: true,
    recommendations: enrichedRecommendations,
    reasoning: parsed.reasoning || `Retrieved ${userHistory.length} movies from history and ${similarMovies.length} similar movies`,
    strategy: 'rag',
    model: selectedModel,
    processingTime: Date.now() - startTime,
  };
}

/**
 * Hybrid recommendations (RAG + Chain-of-Thought)
 */
async function getHybridRecommendations(
  request: RecommendationRequest,
  startTime: number
): Promise<RecommendationResponse> {
  if (!request.userId) {
    throw new Error('Hybrid strategy requires a user ID');
  }

  const selectedModel = request.model || 'gpt-4o-mini';
  const { userProfile, userHistory, similarMovies } = retrieveRAGContext(request.userId, 8);

  const { systemPrompt, userPrompt } = generateHybridPrompt(
    request,
    userProfile,
    userHistory,
    similarMovies
  );

  const response = await callLLM({
    model: selectedModel,
    prompt: userPrompt,
    systemPrompt,
    temperature: 0.7,
    jsonSchema: hybridRecommendationSchema, // Use structured output
  });

  // Track metrics
  const metrics: LLMMetrics = {
    movieId: null,
    model: selectedModel,
    strategy: 'hybrid',
    attribute: 'recommendation',
    start_time: new Date(startTime).toISOString(),
    time_to_first_token_ms: response.timeToFirstToken || null,
    total_latency_ms: Date.now() - startTime,
    prompt_tokens: response.promptTokens || 0,
    completion_tokens: response.completionTokens || 0,
    total_tokens: response.totalTokens || 0,
    success: true,
    error_message: null,
    output_value: response.content.substring(0, 500),
    estimated_cost_usd: estimateCost(selectedModel, response.promptTokens || 0, response.completionTokens || 0),
  };
  saveMetrics(metrics);

  // Parse JSON directly (guaranteed valid by structured outputs)
  const parsed = JSON.parse(response.content);
  const enrichedRecommendations = await enrichRecommendationsWithMovieData(parsed.recommendations);

  return {
    success: true,
    recommendations: enrichedRecommendations,
    reasoning: parsed.reasoning,
    strategy: 'hybrid',
    model: selectedModel,
    processingTime: Date.now() - startTime,
  };
}

/**
 * Parse LLM response to extract recommendations
 */
function parseRecommendationResponse(content: string): {
  reasoning?: string;
  recommendations: Array<{ title: string; score: number; reasons: string[] }>;
} {
  try {
    // Extract JSON from response (try multiple patterns)
    let jsonMatch = content.match(/\{[\s\S]*\}/);

    // If not found, try looking after RECOMMEND: keyword
    if (!jsonMatch && content.includes('RECOMMEND:')) {
      const afterRecommend = content.substring(content.indexOf('RECOMMEND:') + 10);
      jsonMatch = afterRecommend.match(/\{[\s\S]*\}/);
    }

    if (!jsonMatch) {
      console.warn('No JSON found in response. Content:', content.substring(0, 200));
      return { recommendations: [] };
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      reasoning: parsed.reasoning,
      recommendations: parsed.recommendations || [],
    };
  } catch (error) {
    console.error('Failed to parse recommendation response:', error);
    console.error('Content was:', content.substring(0, 500));
    return { recommendations: [] };
  }
}

/**
 * Enrich recommendations with full movie data from database
 */
async function enrichRecommendationsWithMovieData(
  recommendations: Array<{ title: string; score: number; reasons: string[] }>
): Promise<MovieRecommendation[]> {
  const db = getDatabase();
  const enriched: MovieRecommendation[] = [];

  for (const rec of recommendations) {
    const stmt = db.prepare(`
      SELECT * FROM movies_enrichment
      WHERE title LIKE ? AND enriched_at IS NOT NULL
      LIMIT 1
    `);

    const movie = stmt.get(`%${rec.title}%`) as EnrichedMovie | undefined;

    if (movie) {
      enriched.push({
        movie,
        score: rec.score,
        reasons: rec.reasons,
      });
    } else {
      console.warn(`⚠️  Recommended movie not found in enriched set: "${rec.title}"`);
    }
  }

  if (enriched.length === 0 && recommendations.length > 0) {
    console.error(`❌ None of the ${recommendations.length} recommended movies were found in enriched set!`);
    console.error(`Recommended titles: ${recommendations.map(r => r.title).join(', ')}`);
  }

  return enriched;
}

/**
 * Execute ReAct action (query database based on LLM instructions)
 */
function executeReActAction(action: string): string {
  const actionLower = action.toLowerCase();

  let criteria: any = { limit: 5 };

  // Parse genres
  if (actionLower.includes('action')) criteria.genres = ['Action'];
  if (actionLower.includes('comedy')) criteria.genres = ['Comedy'];
  if (actionLower.includes('drama')) criteria.genres = ['Drama'];
  if (actionLower.includes('sci-fi') || actionLower.includes('science fiction')) {
    criteria.genres = ['Science Fiction'];
  }

  // Parse sentiment
  if (actionLower.includes('positive')) criteria.sentiment = 'positive';
  if (actionLower.includes('negative')) criteria.sentiment = 'negative';

  // Parse effectiveness
  if (actionLower.includes('high quality') || actionLower.includes('high effectiveness')) {
    criteria.minEffectiveness = 70;
  }

  const movies = queryMoviesByCriteria(criteria);

  if (movies.length === 0) {
    return 'No movies found matching criteria';
  }

  return movies.map(m => `${m.title} (${m.sentiment}, score: ${m.production_effectiveness_score})`).join(', ');
}

/**
 * Get user profile by ID
 */
function getUserProfile(userId: number): UserProfile | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM user_profiles WHERE userId = ?');
  return stmt.get(userId) as UserProfile | null;
}
