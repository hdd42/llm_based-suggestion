/**
 * Movies Service
 * Database queries for movie data
 */

import { getDatabase } from './db';
import type { EnrichedMovie } from './types';

export interface MovieFilters {
  page?: number;
  limit?: number;
  search?: string;
  sentiment?: string;
  budgetTier?: string;
  revenueTier?: string;
  enriched?: 'true' | 'false';
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface MoviesResponse {
  movies: EnrichedMovie[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Get enriched movies with filtering and pagination
 */
export function getMovies(filters: MovieFilters = {}): MoviesResponse {
  const db = getDatabase();

  const {
    page = 1,
    limit = 20,
    search,
    sentiment,
    budgetTier,
    revenueTier,
    enriched,
    sortBy = 'movieId',
    order = 'asc',
  } = filters;

  // Build WHERE clause
  const conditions: string[] = [];
  const params: any[] = [];

  if (search) {
    conditions.push('title LIKE ?');
    params.push(`%${search}%`);
  }

  if (sentiment) {
    conditions.push('sentiment = ?');
    params.push(sentiment);
  }

  if (budgetTier) {
    conditions.push('budget_tier = ?');
    params.push(budgetTier);
  }

  if (revenueTier) {
    conditions.push('revenue_tier = ?');
    params.push(revenueTier);
  }

  if (enriched === 'true') {
    conditions.push('enriched_at IS NOT NULL');
  } else if (enriched === 'false') {
    conditions.push('enriched_at IS NULL');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Count total
  const countQuery = `SELECT COUNT(*) as count FROM movies_enrichment ${whereClause}`;
  const countResult = db.prepare(countQuery).get(...params) as { count: number };
  const total = countResult.count;

  // Get movies
  const offset = (page - 1) * limit;
  const query = `
    SELECT * FROM movies_enrichment
    ${whereClause}
    ORDER BY ${sortBy} ${order.toUpperCase()}
    LIMIT ? OFFSET ?
  `;

  const movies = db.prepare(query).all(...params, limit, offset) as EnrichedMovie[];

  return {
    movies,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Get single movie by ID
 */
export function getMovieById(movieId: number): EnrichedMovie | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM movies_enrichment WHERE movieId = ?');
  return (stmt.get(movieId) as EnrichedMovie) || null;
}

/**
 * Get all unique genres
 */
export function getGenres(): string[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT DISTINCT genres FROM movies_enrichment WHERE genres IS NOT NULL');
  const results = stmt.all() as Array<{ genres: string }>;

  const genreSet = new Set<string>();

  results.forEach((row) => {
    try {
      const genres = JSON.parse(row.genres);
      if (Array.isArray(genres)) {
        genres.forEach((g: any) => {
          if (g.name) genreSet.add(g.name);
        });
      }
    } catch {
      // Skip invalid JSON
    }
  });

  return Array.from(genreSet).sort();
}

/**
 * Get enrichment statistics
 */
export function getEnrichmentStats(): {
  total: number;
  enriched: number;
  pending: number;
  sentiments: Record<string, number>;
  budgetTiers: Record<string, number>;
  revenueTiers: Record<string, number>;
} {
  const db = getDatabase();

  // Total and enriched counts
  const totalStmt = db.prepare('SELECT COUNT(*) as count FROM movies_enrichment');
  const enrichedStmt = db.prepare('SELECT COUNT(*) as count FROM movies_enrichment WHERE enriched_at IS NOT NULL');

  const total = (totalStmt.get() as { count: number }).count;
  const enriched = (enrichedStmt.get() as { count: number }).count;

  // Sentiment distribution
  const sentimentStmt = db.prepare(`
    SELECT sentiment, COUNT(*) as count
    FROM movies_enrichment
    WHERE sentiment IS NOT NULL
    GROUP BY sentiment
  `);
  const sentiments: Record<string, number> = {};
  (sentimentStmt.all() as Array<{ sentiment: string; count: number }>).forEach((row) => {
    sentiments[row.sentiment] = row.count;
  });

  // Budget tier distribution
  const budgetStmt = db.prepare(`
    SELECT budget_tier, COUNT(*) as count
    FROM movies_enrichment
    WHERE budget_tier IS NOT NULL
    GROUP BY budget_tier
  `);
  const budgetTiers: Record<string, number> = {};
  (budgetStmt.all() as Array<{ budget_tier: string; count: number }>).forEach((row) => {
    budgetTiers[row.budget_tier] = row.count;
  });

  // Revenue tier distribution
  const revenueStmt = db.prepare(`
    SELECT revenue_tier, COUNT(*) as count
    FROM movies_enrichment
    WHERE revenue_tier IS NOT NULL
    GROUP BY revenue_tier
  `);
  const revenueTiers: Record<string, number> = {};
  (revenueStmt.all() as Array<{ revenue_tier: string; count: number }>).forEach((row) => {
    revenueTiers[row.revenue_tier] = row.count;
  });

  return {
    total,
    enriched,
    pending: total - enriched,
    sentiments,
    budgetTiers,
    revenueTiers,
  };
}
