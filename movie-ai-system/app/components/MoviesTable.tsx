'use client';

import { useState, useEffect } from 'react';
import type { EnrichedMovie } from '@/lib/types';

interface MoviesTableProps {
  enrichedOnly?: boolean;
  limit?: number;
}

export default function MoviesTable({ enrichedOnly = true, limit = 20 }: MoviesTableProps) {
  const [movies, setMovies] = useState<EnrichedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchMovies();
  }, [page]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        enriched: enrichedOnly.toString(),
      });

      const response = await fetch(`/api/movies?${params}`);
      const data = await response.json();

      setMovies(data.movies || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentBadge = (sentiment: string | null) => {
    if (!sentiment) return <span className="text-gray-400">-</span>;

    const colors = {
      positive: 'bg-green-100 text-green-800',
      negative: 'bg-red-100 text-red-800',
      neutral: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[sentiment as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
        {sentiment}
      </span>
    );
  };

  const getTierBadge = (tier: string | null) => {
    if (!tier) return <span className="text-gray-400">-</span>;

    const colors = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-purple-100 text-purple-800',
      high: 'bg-orange-100 text-orange-800',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[tier as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
        {tier}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Loading movies...</div>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">
          {enrichedOnly ? 'No enriched movies found. Run data preparation first.' : 'No movies found.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 text-sm text-gray-600">
        Showing {movies.length} of {total} movies
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Movie
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sentiment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Budget Tier
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Revenue Tier
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Effectiveness
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Model
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {movies.map((movie) => (
              <tr key={movie.movieId} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{movie.title}</div>
                  <div className="text-sm text-gray-500 truncate max-w-md">
                    {movie.overview?.substring(0, 100)}...
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getSentimentBadge(movie.sentiment)}
                  {movie.sentiment_score && (
                    <div className="text-xs text-gray-500 mt-1">
                      {(movie.sentiment_score * 100).toFixed(0)}%
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getTierBadge(movie.budget_tier)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getTierBadge(movie.revenue_tier)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {movie.production_effectiveness_score !== null ? (
                    <div className="flex items-center">
                      <div className="text-sm font-medium text-gray-900">
                        {movie.production_effectiveness_score}/100
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                  {movie.enrichment_model || '-'}
                  {movie.enrichment_strategy && (
                    <div className="text-gray-400">{movie.enrichment_strategy}</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <span className="text-sm text-gray-700">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
