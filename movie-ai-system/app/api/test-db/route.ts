/**
 * Test database connection endpoint
 * GET /api/test-db
 */

import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET() {
  try {
    const db = getDatabase();

    // Test queries
    const moviesCount = db.prepare('SELECT COUNT(*) as count FROM movies').get() as { count: number };
    const enrichmentCount = db.prepare('SELECT COUNT(*) as count FROM movies_enrichment').get() as { count: number };
    const metricsCount = db.prepare('SELECT COUNT(*) as count FROM llm_metrics').get() as { count: number };

    // Get sample movie
    const sampleMovie = db.prepare('SELECT * FROM movies_enrichment LIMIT 1').get();

    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      counts: {
        movies: moviesCount.count,
        movies_enrichment: enrichmentCount.count,
        llm_metrics: metricsCount.count,
      },
      sampleMovie,
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
