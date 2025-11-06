/**
 * Movie Enrichment Service
 * Orchestrates LLM calls to enrich movie data with AI-generated attributes
 */

import { getDatabase } from './db';
import { callLLM, estimateCost } from './llm-service';
import { getPromptGenerator } from './prompts';
import type { Movie, EnrichedMovie, LLMMetrics, PromptStrategy, EnrichmentAttribute } from './types';

/**
 * Enrich a single movie with all attributes
 */
export async function enrichMovie(params: {
  movie: Movie;
  model: string;
  strategy: PromptStrategy;
}): Promise<{
  enrichedMovie: Partial<EnrichedMovie>;
  metrics: LLMMetrics[];
  errors: string[];
}> {
  const { movie, model, strategy } = params;
  const metrics: LLMMetrics[] = [];
  const errors: string[] = [];

  const enrichedData: Partial<EnrichedMovie> = {
    movieId: movie.movieId,
  };

  // Attributes to enrich
  const attributes: EnrichmentAttribute[] = [
    'sentiment',
    'budget_tier',
    'revenue_tier',
    'production_effectiveness',
    'target_audience',
  ];

  // Process all attributes in parallel for better performance
  const enrichmentPromises = attributes.map((attribute) =>
    enrichAttribute({
      movie,
      attribute,
      model,
      strategy,
    })
      .then((result) => ({
        success: true as const,
        attribute,
        result,
      }))
      .catch((error) => ({
        success: false as const,
        attribute,
        error: error instanceof Error ? error.message : 'Unknown error',
      }))
  );

  // Wait for all enrichment calls to complete
  const results = await Promise.all(enrichmentPromises);

  // Process results
  for (const result of results) {
    if (result.success) {
      // Merge enriched data
      Object.assign(enrichedData, result.result.enrichedData);
      // Add metrics
      metrics.push(result.result.metrics);
    } else {
      // Handle error
      const errorMsg = `Failed to enrich ${result.attribute}: ${result.error}`;
      errors.push(errorMsg);
      console.error(errorMsg);

      // Add failed metric
      metrics.push({
        movieId: movie.movieId,
        model,
        strategy,
        attribute: result.attribute,
        start_time: new Date().toISOString(),
        time_to_first_token_ms: 0,
        total_latency_ms: 0,
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0,
        success: false,
        error_message: result.error,
        output_value: '',
        estimated_cost_usd: 0,
      });
    }
  }

  // Add metadata
  enrichedData.enriched_at = new Date().toISOString();
  enrichedData.enrichment_model = model;
  enrichedData.enrichment_strategy = strategy;

  return {
    enrichedMovie: enrichedData,
    metrics,
    errors,
  };
}

/**
 * Enrich a single attribute for a movie
 */
async function enrichAttribute(params: {
  movie: Movie;
  attribute: EnrichmentAttribute;
  model: string;
  strategy: PromptStrategy;
}): Promise<{
  enrichedData: Partial<EnrichedMovie>;
  metrics: LLMMetrics;
}> {
  const { movie, attribute, model, strategy } = params;

  const startTime = new Date().toISOString();
  const startMs = Date.now();

  // Get prompt generator
  const promptGenerator = getPromptGenerator(attribute);
  const { systemPrompt, userPrompt } = promptGenerator(movie, strategy);

  // Call LLM
  const response = await callLLM({
    model,
    prompt: userPrompt,
    systemPrompt,
    temperature: 0.3, // Lower temperature for more consistent outputs
  });

  // Parse response
  const enrichedData = parseAttributeResponse(attribute, response.content);

  // Calculate cost
  const cost = estimateCost(model, response.promptTokens, response.completionTokens);

  // Create metrics
  const metrics: LLMMetrics = {
    movieId: movie.movieId,
    model,
    strategy,
    attribute,
    start_time: startTime,
    time_to_first_token_ms: response.timeToFirstToken,
    total_latency_ms: response.totalLatency,
    prompt_tokens: response.promptTokens,
    completion_tokens: response.completionTokens,
    total_tokens: response.totalTokens,
    success: true,
    error_message: null,
    output_value: response.content,
    estimated_cost_usd: cost,
  };

  return {
    enrichedData,
    metrics,
  };
}

/**
 * Parse LLM response for specific attribute
 */
function parseAttributeResponse(attribute: EnrichmentAttribute, content: string): Partial<EnrichedMovie> {
  try {
    // Extract JSON from response (in case LLM adds extra text)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    switch (attribute) {
      case 'sentiment':
        return {
          sentiment: parsed.sentiment,
          sentiment_score: parsed.score,
        };

      case 'budget_tier':
        return {
          budget_tier: parsed.tier,
        };

      case 'revenue_tier':
        return {
          revenue_tier: parsed.tier,
        };

      case 'production_effectiveness':
        return {
          production_effectiveness_score: parsed.score,
        };

      case 'target_audience':
        return {
          target_audience: JSON.stringify(parsed),
        };

      default:
        throw new Error(`Unknown attribute: ${attribute}`);
    }
  } catch (error) {
    console.error(`Failed to parse response for ${attribute}:`, content);
    throw new Error(`Parse error: ${error instanceof Error ? error.message : 'Unknown'}`);
  }
}

/**
 * Save enriched movie to database
 */
export function saveEnrichedMovie(enrichedData: Partial<EnrichedMovie>): void {
  const db = getDatabase();

  const stmt = db.prepare(`
    UPDATE movies_enrichment
    SET
      sentiment = ?,
      sentiment_score = ?,
      budget_tier = ?,
      revenue_tier = ?,
      production_effectiveness_score = ?,
      target_audience = ?,
      enriched_at = ?,
      enrichment_model = ?,
      enrichment_strategy = ?
    WHERE movieId = ?
  `);

  stmt.run(
    enrichedData.sentiment || null,
    enrichedData.sentiment_score || null,
    enrichedData.budget_tier || null,
    enrichedData.revenue_tier || null,
    enrichedData.production_effectiveness_score || null,
    enrichedData.target_audience || null,
    enrichedData.enriched_at || null,
    enrichedData.enrichment_model || null,
    enrichedData.enrichment_strategy || null,
    enrichedData.movieId
  );
}

/**
 * Save LLM metrics to database
 */
export function saveMetrics(metrics: LLMMetrics): void {
  const db = getDatabase();

  const stmt = db.prepare(`
    INSERT INTO llm_metrics (
      movieId, model, strategy, attribute,
      start_time, time_to_first_token_ms, total_latency_ms,
      prompt_tokens, completion_tokens, total_tokens,
      success, error_message, output_value, estimated_cost_usd
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    metrics.movieId,
    metrics.model,
    metrics.strategy,
    metrics.attribute,
    metrics.start_time,
    metrics.time_to_first_token_ms,
    metrics.total_latency_ms,
    metrics.prompt_tokens,
    metrics.completion_tokens,
    metrics.total_tokens,
    metrics.success ? 1 : 0,
    metrics.error_message,
    metrics.output_value,
    metrics.estimated_cost_usd
  );
}

/**
 * Get all movies pending enrichment
 */
export function getPendingMovies(): Movie[] {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT * FROM movies_enrichment
    WHERE enriched_at IS NULL
    ORDER BY movieId
  `);

  return stmt.all() as Movie[];
}

/**
 * Get enrichment progress
 */
export function getEnrichmentProgress(): {
  total: number;
  enriched: number;
  pending: number;
  percentage: number;
} {
  const db = getDatabase();

  const totalStmt = db.prepare('SELECT COUNT(*) as count FROM movies_enrichment');
  const enrichedStmt = db.prepare('SELECT COUNT(*) as count FROM movies_enrichment WHERE enriched_at IS NOT NULL');

  const total = (totalStmt.get() as { count: number }).count;
  const enriched = (enrichedStmt.get() as { count: number }).count;
  const pending = total - enriched;
  const percentage = total > 0 ? (enriched / total) * 100 : 0;

  return {
    total,
    enriched,
    pending,
    percentage,
  };
}

/**
 * Reset all enrichment data
 * Clears enrichment columns in movies_enrichment table and deletes all metrics
 */
export function resetEnrichmentData(): {
  moviesReset: number;
  metricsDeleted: number;
} {
  const db = getDatabase();

  // Reset enrichment columns in movies_enrichment
  const resetStmt = db.prepare(`
    UPDATE movies_enrichment
    SET
      sentiment = NULL,
      sentiment_score = NULL,
      budget_tier = NULL,
      revenue_tier = NULL,
      production_effectiveness_score = NULL,
      target_audience = NULL,
      enriched_at = NULL,
      enrichment_model = NULL,
      enrichment_strategy = NULL
    WHERE enriched_at IS NOT NULL
  `);

  const resetResult = resetStmt.run();
  const moviesReset = resetResult.changes;

  // Delete all metrics
  const deleteMetricsStmt = db.prepare('DELETE FROM llm_metrics');
  const metricsResult = deleteMetricsStmt.run();
  const metricsDeleted = metricsResult.changes;

  return {
    moviesReset,
    metricsDeleted,
  };
}
