/**
 * RAG (Retrieval-Augmented Generation) Service
 * Retrieves relevant movies from database to provide context for LLM recommendations
 */

import { getDatabase } from './db';
import type { EnrichedMovie, UserProfile, ViewingHistory } from './types';

/**
 * Get user's viewing history
 */
export function getUserViewingHistory(userId: number): ViewingHistory[] {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT * FROM user_viewing_history
    WHERE userId = ?
    ORDER BY watched_at DESC
    LIMIT 20
  `);

  return stmt.all(userId) as ViewingHistory[];
}

/**
 * Get movies from user's viewing history with enriched data
 */
export function getUserWatchedMovies(userId: number): EnrichedMovie[] {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT m.* FROM movies_enrichment m
    INNER JOIN user_viewing_history h ON m.movieId = h.movieId
    WHERE h.userId = ?
    ORDER BY h.watched_at DESC
    LIMIT 20
  `);

  return stmt.all(userId) as EnrichedMovie[];
}

/**
 * Find similar movies based on genres
 */
export function findSimilarMoviesByGenre(genresList: string[], limit: number = 10): EnrichedMovie[] {
  const db = getDatabase();

  // Build genre filter
  const genreConditions = genresList.map(() => `genres LIKE ?`).join(' OR ');

  const stmt = db.prepare(`
    SELECT * FROM movies_enrichment
    WHERE (${genreConditions})
    ORDER BY RANDOM()
    LIMIT ?
  `);

  const params = [...genresList.map(g => `%"${g}"%`), limit];

  return stmt.all(...params) as EnrichedMovie[];
}

/**
 * Find similar movies based on sentiment and budget tier
 */
export function findSimilarMoviesByAttributes(
  sentiment: string | null,
  budgetTier: string | null,
  limit: number = 10
): EnrichedMovie[] {
  const db = getDatabase();

  let query = `
    SELECT * FROM movies_enrichment
    WHERE enriched_at IS NOT NULL
  `;

  const params: any[] = [];

  if (sentiment) {
    query += ` AND sentiment = ?`;
    params.push(sentiment);
  }

  if (budgetTier) {
    query += ` AND budget_tier = ?`;
    params.push(budgetTier);
  }

  query += ` ORDER BY production_effectiveness_score DESC LIMIT ?`;
  params.push(limit);

  const stmt = db.prepare(query);

  return stmt.all(...params) as EnrichedMovie[];
}

/**
 * Retrieve context for RAG-based recommendations
 * Combines user history and similar movies
 */
export function retrieveRAGContext(userId: number, limit: number = 10): {
  userHistory: EnrichedMovie[];
  similarMovies: EnrichedMovie[];
  userProfile: UserProfile | null;
} {
  const db = getDatabase();

  // Get user profile
  const profileStmt = db.prepare('SELECT * FROM user_profiles WHERE userId = ?');
  const userProfile = profileStmt.get(userId) as UserProfile | null;

  // Get user's watched movies
  const userHistory = getUserWatchedMovies(userId);

  // Extract preferred genres from profile
  let preferredGenres: string[] = [];
  if (userProfile?.preferred_genres) {
    try {
      preferredGenres = JSON.parse(userProfile.preferred_genres);
    } catch (e) {
      console.error('Failed to parse preferred genres:', e);
    }
  }

  // Find similar movies based on preferences
  let similarMovies: EnrichedMovie[] = [];

  if (preferredGenres.length > 0) {
    similarMovies = findSimilarMoviesByGenre(preferredGenres, limit);
  } else {
    // Fallback: get random movies from enrichment table
    const stmt = db.prepare(`
      SELECT * FROM movies_enrichment
      ORDER BY RANDOM()
      LIMIT ?
    `);
    similarMovies = stmt.all(limit) as EnrichedMovie[];
  }

  // Remove movies user has already watched
  const watchedIds = new Set(userHistory.map(m => m.movieId));
  similarMovies = similarMovies.filter(m => !watchedIds.has(m.movieId));

  return {
    userHistory,
    similarMovies,
    userProfile,
  };
}

/**
 * Find movies matching specific criteria (for ReAct queries)
 */
export function queryMoviesByCriteria(criteria: {
  genres?: string[];
  sentiment?: string;
  budgetTier?: string;
  minEffectiveness?: number;
  limit?: number;
}): EnrichedMovie[] {
  const db = getDatabase();

  let query = `
    SELECT * FROM movies_enrichment
    WHERE 1=1
  `;

  const params: any[] = [];

  if (criteria.genres && criteria.genres.length > 0) {
    const genreConditions = criteria.genres.map(() => `genres LIKE ?`).join(' OR ');
    query += ` AND (${genreConditions})`;
    params.push(...criteria.genres.map(g => `%"${g}"%`));
  }

  if (criteria.sentiment && criteria.sentiment !== '') {
    query += ` AND sentiment = ?`;
    params.push(criteria.sentiment);
  }

  if (criteria.budgetTier && criteria.budgetTier !== '') {
    query += ` AND budget_tier = ?`;
    params.push(criteria.budgetTier);
  }

  if (criteria.minEffectiveness) {
    query += ` AND (production_effectiveness_score >= ? OR production_effectiveness_score IS NULL)`;
    params.push(criteria.minEffectiveness);
  }

  query += ` ORDER BY RANDOM() LIMIT ?`;
  params.push(criteria.limit || 10);

  const stmt = db.prepare(query);

  return stmt.all(...params) as EnrichedMovie[];
}

/**
 * Format movie for context window (concise representation)
 */
export function formatMovieForContext(movie: EnrichedMovie): string {
  const genres = extractGenres(movie.genres);

  return `Title: ${movie.title}
Overview: ${movie.overview?.substring(0, 150)}...
Genres: ${genres.join(', ')}
Sentiment: ${movie.sentiment || 'unknown'}
Budget Tier: ${movie.budget_tier || 'unknown'}
Effectiveness Score: ${movie.production_effectiveness_score || 'N/A'}/100`;
}

/**
 * Extract genres from JSON string
 */
function extractGenres(genresJson: string | null): string[] {
  if (!genresJson) return [];

  try {
    const parsed = JSON.parse(genresJson);
    if (Array.isArray(parsed)) {
      return parsed.map((g: any) => g.name || g).filter(Boolean);
    }
  } catch (e) {
    // Ignore parse errors
  }

  return [];
}

/**
 * Get all available movie titles from enrichment table
 * This helps constrain LLM recommendations to available movies
 */
export function getAvailableMovieTitles(limit: number = 100): string[] {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT title FROM movies_enrichment
    ORDER BY RANDOM()
    LIMIT ?
  `);

  const movies = stmt.all(limit) as Array<{ title: string }>;
  return movies.map(m => m.title);
}

/**
 * Get sample of available movies with basic info for context
 */
export function getSampleAvailableMovies(limit: number = 50): Array<{ title: string; genres: string }> {
  const db = getDatabase();

  const stmt = db.prepare(`
    SELECT title, genres FROM movies_enrichment
    ORDER BY RANDOM()
    LIMIT ?
  `);

  return stmt.all(limit) as Array<{ title: string; genres: string }>;
}
