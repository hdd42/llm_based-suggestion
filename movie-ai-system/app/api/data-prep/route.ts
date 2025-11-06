/**
 * Data Preparation Endpoint
 * POST /api/data-prep
 *
 * Runs LLM enrichment on movies with batch processing and concurrency control
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  enrichMovie,
  saveEnrichedMovie,
  saveMetrics,
  getPendingMovies,
  getEnrichmentProgress,
  resetEnrichmentData,
} from '@/lib/enrichment-service';
import type { EnrichmentRequest, EnrichmentResponse, LLMMetrics } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as EnrichmentRequest;

    const model = body.model || process.env.DEFAULT_MODEL || 'gpt-4o-mini';
    const strategy = body.strategy || process.env.DEFAULT_STRATEGY || 'zero-shot';
    const batchSize = body.batchSize || parseInt(process.env.DEFAULT_BATCH_SIZE || '15');

    console.log(`Starting enrichment: model=${model}, strategy=${strategy}, batch=${batchSize}`);

    // Get pending movies
    const pendingMovies = getPendingMovies();

    if (pendingMovies.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No pending movies to enrich',
        processed: 0,
        failed: 0,
        totalTime: 0,
        metrics: [],
      });
    }

    const startTime = Date.now();
    const allMetrics: LLMMetrics[] = [];
    let processed = 0;
    let failed = 0;

    // Process in batches
    for (let i = 0; i < pendingMovies.length; i += batchSize) {
      const batch = pendingMovies.slice(i, i + batchSize);

      console.log(`Processing batch ${Math.floor(i / batchSize) + 1}: ${batch.length} movies`);

      // Process batch concurrently
      const batchPromises = batch.map((movie) =>
        enrichMovie({ movie, model, strategy: strategy as any })
          .then((result) => {
            // Save to database
            saveEnrichedMovie(result.enrichedMovie);

            // Save metrics
            result.metrics.forEach((metric) => {
              saveMetrics(metric);
              allMetrics.push(metric);
            });

            processed++;

            console.log(`✓ Enriched movie ${movie.movieId}: ${movie.title}`);

            return { success: true, movieId: movie.movieId, errors: result.errors };
          })
          .catch((error) => {
            failed++;
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            console.error(`✗ Failed to enrich movie ${movie.movieId}: ${errorMsg}`);

            return { success: false, movieId: movie.movieId, error: errorMsg };
          })
      );

      // Wait for batch to complete
      await Promise.all(batchPromises);

      // Small delay between batches to avoid rate limiting
      if (i + batchSize < pendingMovies.length) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    const totalTime = Date.now() - startTime;

    // Get final progress
    const progress = getEnrichmentProgress();

    const response: EnrichmentResponse = {
      success: true,
      processed,
      failed,
      totalTime,
      metrics: allMetrics,
    };

    console.log(`Enrichment complete: ${processed} processed, ${failed} failed in ${totalTime}ms`);
    console.log(`Progress: ${progress.enriched}/${progress.total} (${progress.percentage.toFixed(1)}%)`);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Data prep error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        processed: 0,
        failed: 0,
        totalTime: 0,
        metrics: [],
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/data-prep
 * Get enrichment status and progress
 */
export async function GET() {
  try {
    const progress = getEnrichmentProgress();

    return NextResponse.json({
      success: true,
      progress,
    });
  } catch (error) {
    console.error('Progress check error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/data-prep
 * Reset all enrichment data and metrics
 */
export async function DELETE() {
  try {
    console.log('Resetting enrichment data...');

    const result = resetEnrichmentData();

    console.log(`Reset complete: ${result.moviesReset} movies, ${result.metricsDeleted} metrics deleted`);

    // Get fresh progress after reset
    const progress = getEnrichmentProgress();

    return NextResponse.json({
      success: true,
      message: 'Enrichment data reset successfully',
      moviesReset: result.moviesReset,
      metricsDeleted: result.metricsDeleted,
      progress,
    });
  } catch (error) {
    console.error('Reset error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
