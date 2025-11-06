/**
 * Recommendation API Endpoint
 * POST /api/recommend - Get movie recommendations using various strategies
 */

import { NextRequest, NextResponse } from 'next/server';
import { getRecommendations } from '@/lib/recommendation-service';
import type { RecommendationRequest } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RecommendationRequest;

    // Validate strategy
    const validStrategies = ['chain-of-thought', 'react', 'rag', 'hybrid'];
    if (!validStrategies.includes(body.strategy)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid strategy. Must be one of: ${validStrategies.join(', ')}`,
        },
        { status: 400 }
      );
    }

    // RAG and Hybrid require userId
    if ((body.strategy === 'rag' || body.strategy === 'hybrid') && !body.userId) {
      return NextResponse.json(
        {
          success: false,
          error: `${body.strategy} strategy requires a userId`,
        },
        { status: 400 }
      );
    }

    console.log(`Getting recommendations: strategy=${body.strategy}, userId=${body.userId || 'none'}`);

    const result = await getRecommendations(body);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Recommendation API error:', error);

    return NextResponse.json(
      {
        success: false,
        recommendations: [],
        strategy: 'unknown',
        processingTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
