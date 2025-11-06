/**
 * TypeScript types for movie data and enrichment
 */

// Original movie data from database
export interface Movie {
  movieId: number;
  imdbId: string;
  title: string;
  overview: string;
  productionCompanies: string; // JSON string
  releaseDate: string;
  budget: number;
  revenue: number;
  runtime: number;
  language: string | null;
  genres: string; // JSON string
  status: string;
}

// Enriched movie data with AI-generated attributes
export interface EnrichedMovie extends Movie {
  sentiment: string | null; // positive/negative/neutral
  sentiment_score: number | null; // 0-1 confidence
  budget_tier: string | null; // low/medium/high
  revenue_tier: string | null; // low/medium/high
  production_effectiveness_score: number | null; // 0-100
  target_audience: string | null; // JSON string

  // Metadata
  enriched_at: string | null; // ISO timestamp
  enrichment_model: string | null; // e.g., "gpt-4o-mini"
  enrichment_strategy: string | null; // e.g., "zero-shot"
}

// LLM metrics tracking
export interface LLMMetrics {
  metric_id?: number;
  movieId: number | null;  // Can be null for non-enrichment operations (e.g., recommendations, queries)
  model: string;
  strategy: string;
  attribute: string | null;  // Can be null for general operations

  // Timing
  start_time: string;
  time_to_first_token_ms: number | null;  // May be null if streaming isn't used
  total_latency_ms: number;

  // Tokens
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;

  // Results
  success: boolean;
  error_message: string | null;
  output_value: string | null;  // Can be null on error

  // Cost
  estimated_cost_usd: number | null;
}

// API request/response types
export interface EnrichmentRequest {
  model?: string; // Default: gpt-4o-mini
  strategy?: string; // Default: zero-shot
  batchSize?: number; // Default: 5
}

export interface EnrichmentResponse {
  success: boolean;
  processed: number;
  failed: number;
  totalTime: number;
  metrics: LLMMetrics[];
}

// Model configuration
export interface ModelConfig {
  name: string;
  provider: 'openai' | 'openai-compatible';
  baseURL?: string;
  apiKey: string;
  maxTokens?: number;
}

// Prompting strategies
export type PromptStrategy = 'zero-shot' | 'few-shot' | 'chain-of-thought';

// Recommendation strategies
export type RecommendationStrategy = 'chain-of-thought' | 'react' | 'rag' | 'hybrid';

// Enrichment attributes
export type EnrichmentAttribute =
  | 'sentiment'
  | 'budget_tier'
  | 'revenue_tier'
  | 'production_effectiveness'
  | 'target_audience';

// User profile
export interface UserProfile {
  userId: number;
  name: string;
  age: number | null;
  gender: string | null;
  preferred_genres: string; // JSON array
  preferred_sentiment: string | null;
  preferred_budget_tier: string | null;
  mood_preferences: string; // JSON object
  typical_viewing_time: string | null;
  created_at: string;
}

// Viewing history
export interface ViewingHistory {
  id: number;
  userId: number;
  movieId: number;
  rating: number | null;
  watched_at: string;
  context: string | null; // JSON object
}

// Recommendation request
export interface RecommendationRequest {
  userId?: number;
  strategy: RecommendationStrategy;
  model?: string; // Model to use (gpt-4o-mini, gpt-4o)
  mood?: string;
  timeOfDay?: string;
  occasion?: string;
  query?: string; // For natural language queries
  limit?: number; // Number of recommendations
}

// Recommendation response
export interface RecommendationResponse {
  success: boolean;
  recommendations: MovieRecommendation[];
  reasoning?: string | ReasoningStep[]; // For CoT and ReAct
  strategy: RecommendationStrategy;
  model?: string; // Model used for recommendation
  processingTime: number;
  error?: string;
}

// Movie recommendation with score
export interface MovieRecommendation {
  movie: EnrichedMovie;
  score: number; // 0-100
  reasons: string[];
}

// Reasoning step (for ReAct)
export interface ReasoningStep {
  step: number;
  type: 'think' | 'act' | 'observe';
  content: string;
}
