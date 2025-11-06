/**
 * Natural Language Query API
 * POST /api/query - Query movies using natural language
 */

import { NextRequest, NextResponse } from 'next/server';
import { queryMovies } from '@/lib/query-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, model } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: 'Query string is required',
        },
        { status: 400 }
      );
    }

    console.log(`Processing natural language query: "${query}" with model: ${model || 'default'}`);

    const result = await queryMovies(query, model);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Query API error:', error);

    return NextResponse.json(
      {
        success: false,
        explanation: '',
        movies: [],
        count: 0,
        processingTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
