/**
 * Metrics API Endpoint
 * GET /api/metrics - Get LLM performance metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getMetricsOverview,
  getMetricsByModel,
  getMetricsByStrategy,
  getMetricsByAttribute,
  getDetailedMetrics,
  getCostBreakdown,
} from '@/lib/metrics-service';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const view = searchParams.get('view') || 'overview';

    // Extract filter parameters
    const modelFilter = searchParams.get('model') || undefined;
    const strategyFilter = searchParams.get('strategy') || undefined;

    switch (view) {
      case 'overview':
        return NextResponse.json({
          overview: getMetricsOverview(modelFilter, strategyFilter),
          byModel: getMetricsByModel(strategyFilter),
          byStrategy: getMetricsByStrategy(modelFilter),
          byAttribute: getMetricsByAttribute(modelFilter, strategyFilter),
          costBreakdown: getCostBreakdown(modelFilter, strategyFilter),
        });

      case 'detailed':
        const filters = {
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '50'),
          model: modelFilter,
          strategy: strategyFilter,
          attribute: searchParams.get('attribute') || undefined,
          success: searchParams.get('success') === 'true' ? true : searchParams.get('success') === 'false' ? false : undefined,
        };

        return NextResponse.json(getDetailedMetrics(filters));

      default:
        return NextResponse.json(
          {
            error: 'Invalid view parameter. Use "overview" or "detailed".',
          },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Metrics API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
