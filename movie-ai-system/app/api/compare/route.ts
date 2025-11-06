/**
 * Movie Comparison API
 * POST /api/compare - Compare multiple movies
 */

import { NextRequest, NextResponse } from 'next/server';
import { compareMovies } from '@/lib/query-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { movieIds } = body;

    if (!Array.isArray(movieIds) || movieIds.length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: 'At least 2 movie IDs are required for comparison',
        },
        { status: 400 }
      );
    }

    if (movieIds.length > 5) {
      return NextResponse.json(
        {
          success: false,
          error: 'Maximum 5 movies can be compared at once',
        },
        { status: 400 }
      );
    }

    console.log(`Comparing ${movieIds.length} movies: ${movieIds.join(', ')}`);

    const result = await compareMovies(movieIds);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Compare API error:', error);

    return NextResponse.json(
      {
        success: false,
        movies: [],
        comparison: null,
        processingTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
