/**
 * Query Service - Natural Language Query and Movie Comparison
 */

import { callLLM, estimateCost } from './llm-service';
import { getDatabase } from './db';
import { queryParserSchema, movieComparisonSchema, ratingPredictionSchema } from './query-schemas';
import { saveMetrics } from './enrichment-service';
import type { EnrichedMovie, LLMMetrics } from './types';

/**
 * Parse natural language query and return matching movies
 */
export async function queryMovies(naturalLanguageQuery: string, model?: string): Promise<{
  success: boolean;
  explanation: string;
  movies: EnrichedMovie[];
  count: number;
  processingTime: number;
  error?: string;
}> {
  const startTime = Date.now();
  const selectedModel = model || 'gpt-4o-mini';

  try {
    // Step 1: Use LLM to parse the natural language query into structured filters
    const parsePrompt = `Parse the following natural language movie query into structured filters.

Query: "${naturalLanguageQuery}"

Available filters:
- genres: Array of genre names (e.g., ["Action", "Comedy"])
- sentiment: "positive", "negative", or "neutral"
- budget_tier: "low", "medium", or "high"
- revenue_tier: "low", "medium", or "high"
- min_effectiveness: Minimum production effectiveness score (0-100)
- max_effectiveness: Maximum production effectiveness score (0-100)
- target_audience: Array of audience keywords

Extract only the filters that are explicitly mentioned or strongly implied in the query.
Set a reasonable limit based on the query (default 20, unless "all" or specific number mentioned).`;

    const response = await callLLM({
      model: selectedModel,
      prompt: parsePrompt,
      systemPrompt: 'You are a precise query parser for a movie database. Extract structured filters from natural language queries.',
      temperature: 0.3,
      jsonSchema: queryParserSchema,
    });

    // Track metrics
    const metrics: LLMMetrics = {
      movieId: null,
      model: selectedModel,
      strategy: 'query-parsing',
      attribute: 'query',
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

    const parsed = JSON.parse(response.content);
    const { explanation, filters, limit } = parsed;

    // Step 2: Build SQL query from filters
    const db = getDatabase();
    let query = `
      SELECT * FROM movies_enrichment
      WHERE enriched_at IS NOT NULL
    `;
    const params: any[] = [];

    if (filters.genres && filters.genres.length > 0) {
      const genreConditions = filters.genres.map(() => `genres LIKE ?`).join(' OR ');
      query += ` AND (${genreConditions})`;
      params.push(...filters.genres.map((g: string) => `%"${g}"%`));
    }

    if (filters.sentiment && filters.sentiment !== '') {
      query += ` AND sentiment = ?`;
      params.push(filters.sentiment);
    }

    if (filters.budget_tier && filters.budget_tier !== '') {
      query += ` AND budget_tier = ?`;
      params.push(filters.budget_tier);
    }

    if (filters.revenue_tier && filters.revenue_tier !== '') {
      query += ` AND revenue_tier = ?`;
      params.push(filters.revenue_tier);
    }

    if (filters.min_effectiveness !== undefined && filters.min_effectiveness !== null) {
      query += ` AND production_effectiveness_score >= ?`;
      params.push(filters.min_effectiveness);
    }

    if (filters.max_effectiveness !== undefined && filters.max_effectiveness !== null) {
      query += ` AND production_effectiveness_score <= ?`;
      params.push(filters.max_effectiveness);
    }

    if (filters.target_audience && filters.target_audience.length > 0) {
      const audienceConditions = filters.target_audience.map(() => `target_audience LIKE ?`).join(' OR ');
      query += ` AND (${audienceConditions})`;
      params.push(...filters.target_audience.map((a: string) => `%${a}%`));
    }

    query += ` ORDER BY production_effectiveness_score DESC LIMIT ?`;
    params.push(limit);

    const stmt = db.prepare(query);
    const movies = stmt.all(...params) as EnrichedMovie[];

    return {
      success: true,
      explanation,
      movies,
      count: movies.length,
      processingTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Query error:', error);
    return {
      success: false,
      explanation: 'Failed to process query',
      movies: [],
      count: 0,
      processingTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Compare multiple movies using LLM analysis
 */
export async function compareMovies(movieIds: number[]): Promise<{
  success: boolean;
  movies: EnrichedMovie[];
  comparison: {
    summary: string;
    comparisons: Array<{
      category: string;
      analysis: string;
      winner: string;
    }>;
    recommendation: string;
  } | null;
  processingTime: number;
  error?: string;
}> {
  const startTime = Date.now();

  try {
    // Fetch movies from database
    const db = getDatabase();
    const placeholders = movieIds.map(() => '?').join(',');
    const stmt = db.prepare(`
      SELECT * FROM movies_enrichment
      WHERE movieId IN (${placeholders})
    `);
    const movies = stmt.all(...movieIds) as EnrichedMovie[];

    if (movies.length < 2) {
      return {
        success: false,
        movies: [],
        comparison: null,
        processingTime: Date.now() - startTime,
        error: 'Need at least 2 movies to compare',
      };
    }

    // Format movie data for LLM
    const movieDescriptions = movies.map(m => `
**${m.title}** (${m.releaseDate?.substring(0, 4) || 'Unknown'})
- Budget: $${(m.budget || 0).toLocaleString()} (${m.budget_tier || 'unknown'} tier)
- Revenue: $${(m.revenue || 0).toLocaleString()} (${m.revenue_tier || 'unknown'} tier)
- Production Effectiveness: ${m.production_effectiveness_score || 'N/A'}/100
- Sentiment: ${m.sentiment || 'unknown'}
- Genres: ${m.genres || 'unknown'}
- Target Audience: ${m.target_audience || 'unknown'}
- Runtime: ${m.runtime || 'unknown'} minutes
- Overview: ${m.overview?.substring(0, 200)}...
    `).join('\n\n');

    const comparePrompt = `Compare the following ${movies.length} movies and provide detailed analysis:

${movieDescriptions}

Provide a comprehensive comparison covering:
1. Financial Performance (Budget vs Revenue)
2. Production Effectiveness
3. Sentiment and Tone
4. Genre and Target Audience
5. Overall Value and Quality

For each category, analyze the differences and determine which movie performs better.`;

    const response = await callLLM({
      model: 'gpt-4o-mini',
      prompt: comparePrompt,
      systemPrompt: 'You are a movie analyst expert. Provide detailed, objective comparisons between movies across multiple dimensions.',
      temperature: 0.7,
      jsonSchema: movieComparisonSchema,
    });

    // Track metrics
    const metrics: LLMMetrics = {
      movieId: null,
      model: 'gpt-4o-mini',
      strategy: 'comparison',
      attribute: 'compare',
      start_time: new Date(startTime).toISOString(),
      time_to_first_token_ms: response.timeToFirstToken || null,
      total_latency_ms: Date.now() - startTime,
      prompt_tokens: response.promptTokens || 0,
      completion_tokens: response.completionTokens || 0,
      total_tokens: response.totalTokens || 0,
      success: true,
      error_message: null,
      output_value: response.content.substring(0, 500),
      estimated_cost_usd: estimateCost('gpt-4o-mini', response.promptTokens || 0, response.completionTokens || 0),
    };
    saveMetrics(metrics);

    const comparison = JSON.parse(response.content);

    return {
      success: true,
      movies,
      comparison,
      processingTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Comparison error:', error);
    return {
      success: false,
      movies: [],
      comparison: null,
      processingTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Predict rating for a movie using LLM
 */
export async function predictRating(movieId: number): Promise<{
  success: boolean;
  movie: EnrichedMovie | null;
  prediction: {
    predicted_rating: number;
    confidence: string;
    reasoning: string;
    factors: Array<{
      factor: string;
      impact: string;
      description: string;
    }>;
  } | null;
  processingTime: number;
  error?: string;
}> {
  const startTime = Date.now();

  try {
    // Fetch movie from database
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM movies_enrichment WHERE movieId = ?');
    const movie = stmt.get(movieId) as EnrichedMovie | undefined;

    if (!movie) {
      return {
        success: false,
        movie: null,
        prediction: null,
        processingTime: Date.now() - startTime,
        error: 'Movie not found',
      };
    }

    const predictPrompt = `Predict a rating (out of 10) for the following movie based on its attributes:

**${movie.title}** (${movie.releaseDate?.substring(0, 4) || 'Unknown'})
- Budget: $${(movie.budget || 0).toLocaleString()} (${movie.budget_tier || 'unknown'} tier)
- Revenue: $${(movie.revenue || 0).toLocaleString()} (${movie.revenue_tier || 'unknown'} tier)
- Production Effectiveness: ${movie.production_effectiveness_score || 'N/A'}/100
- Sentiment: ${movie.sentiment || 'unknown'}
- Genres: ${movie.genres || 'unknown'}
- Target Audience: ${movie.target_audience || 'unknown'}
- Runtime: ${movie.runtime || 'unknown'} minutes
- Overview: ${movie.overview}

Consider:
- Production effectiveness score (higher is better)
- Budget-to-revenue ratio
- Sentiment (positive tends to correlate with higher ratings)
- Genre popularity
- Target audience appeal

Provide a predicted rating and explain the key factors influencing your prediction.`;

    const response = await callLLM({
      model: 'gpt-4o-mini',
      prompt: predictPrompt,
      systemPrompt: 'You are a movie rating prediction expert. Analyze movie attributes and provide accurate rating predictions with clear reasoning.',
      temperature: 0.5,
      jsonSchema: ratingPredictionSchema,
    });

    // Track metrics
    const metrics: LLMMetrics = {
      movieId: movieId,
      model: 'gpt-4o-mini',
      strategy: 'prediction',
      attribute: 'rating',
      start_time: new Date(startTime).toISOString(),
      time_to_first_token_ms: response.timeToFirstToken || null,
      total_latency_ms: Date.now() - startTime,
      prompt_tokens: response.promptTokens || 0,
      completion_tokens: response.completionTokens || 0,
      total_tokens: response.totalTokens || 0,
      success: true,
      error_message: null,
      output_value: response.content.substring(0, 500),
      estimated_cost_usd: estimateCost('gpt-4o-mini', response.promptTokens || 0, response.completionTokens || 0),
    };
    saveMetrics(metrics);

    const prediction = JSON.parse(response.content);

    return {
      success: true,
      movie,
      prediction,
      processingTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Rating prediction error:', error);
    return {
      success: false,
      movie: null,
      prediction: null,
      processingTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
