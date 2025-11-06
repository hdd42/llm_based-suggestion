/**
 * Rating Prediction API
 * POST /api/predict-rating - Predict rating for a movie
 */

import { NextRequest, NextResponse } from 'next/server';
import { predictRating } from '@/lib/query-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { movieId } = body;

    if (!movieId || typeof movieId !== 'number') {
      return NextResponse.json(
        {
          success: false,
          error: 'Valid movie ID is required',
        },
        { status: 400 }
      );
    }

    console.log(`Predicting rating for movie: ${movieId}`);

    const result = await predictRating(movieId);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Rating prediction API error:', error);

    return NextResponse.json(
      {
        success: false,
        movie: null,
        prediction: null,
        processingTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
