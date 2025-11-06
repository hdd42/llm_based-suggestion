/**
 * Movies API Endpoint
 * GET /api/movies - List movies with filters and pagination
 */

import { NextRequest, NextResponse } from 'next/server';
import { getMovies, getGenres, getEnrichmentStats } from '@/lib/movies-service';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse query parameters
    const filters = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      search: searchParams.get('search') || undefined,
      sentiment: searchParams.get('sentiment') || undefined,
      budgetTier: searchParams.get('budgetTier') || undefined,
      revenueTier: searchParams.get('revenueTier') || undefined,
      enriched: (searchParams.get('enriched') as 'true' | 'false' | undefined) || undefined,
      sortBy: searchParams.get('sortBy') || 'movieId',
      order: (searchParams.get('order') as 'asc' | 'desc') || 'asc',
    };

    const result = getMovies(filters);

    // Get additional metadata if requested
    const includeStats = searchParams.get('includeStats') === 'true';
    const includeGenres = searchParams.get('includeGenres') === 'true';

    const response: any = result;

    if (includeStats) {
      response.stats = getEnrichmentStats();
    }

    if (includeGenres) {
      response.genres = getGenres();
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Movies API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
