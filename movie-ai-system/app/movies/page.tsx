/**
 * Movies page - Browse, query, and compare movies
 */

'use client';

import { useState, useEffect } from 'react';
import type { EnrichedMovie } from '@/lib/types';

export default function MoviesPage() {
  const [query, setQuery] = useState('show all movies');
  const [model, setModel] = useState('gpt-4o-mini');
  const [loading, setLoading] = useState(false);
  const [queryResult, setQueryResult] = useState<any>(null);
  const [selectedMovies, setSelectedMovies] = useState<Set<number>>(new Set());
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [displayMovies, setDisplayMovies] = useState<EnrichedMovie[]>([]);
  const [showRatingPrediction, setShowRatingPrediction] = useState<any>(null);
  const [predictingRatingFor, setPredictingRatingFor] = useState<number | null>(null);

  // Example queries
  const exampleQueries = [
    'Show me action movies with high revenue and positive sentiment',
    'Find drama or thriller movies with medium budget and high effectiveness',
    'Show me all action movies',
    'Find comedy movies with positive sentiment',
    'List drama movies with high budget',
    'Show animated or family movies',
    'Find movies with high revenue',
    'Show me sci-fi or thriller movies',
    'List movies with medium budget and positive sentiment',
    'Find all horror movies',
  ];

  // Load all movies on page mount
  useEffect(() => {
    handleSearch();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setQueryResult(null);
    setSelectedMovies(new Set());
    setComparisonResult(null);

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, model }),
      });

      const data = await response.json();
      setQueryResult(data);
      setDisplayMovies(data.movies || []);
    } catch (error) {
      console.error('Query failed:', error);
      setQueryResult({ success: false, error: 'Failed to process query' });
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async () => {
    if (selectedMovies.size < 2) {
      alert('Please select at least 2 movies to compare');
      return;
    }

    setCompareLoading(true);
    setComparisonResult(null);

    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieIds: Array.from(selectedMovies) }),
      });

      const data = await response.json();
      setComparisonResult(data);
    } catch (error) {
      console.error('Comparison failed:', error);
      setComparisonResult({ success: false, error: 'Failed to compare movies' });
    } finally {
      setCompareLoading(false);
    }
  };

  const handlePredictRating = async (movieId: number) => {
    // Prevent duplicate requests
    if (predictingRatingFor === movieId) {
      return;
    }

    setPredictingRatingFor(movieId);
    setShowRatingPrediction(null);

    try {
      const response = await fetch('/api/predict-rating', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId }),
      });

      const data = await response.json();
      setShowRatingPrediction(data);
    } catch (error) {
      console.error('Rating prediction failed:', error);
      setShowRatingPrediction({ success: false, error: 'Failed to predict rating' });
    } finally {
      setPredictingRatingFor(null);
    }
  };

  const toggleMovieSelection = (movieId: number) => {
    const newSelection = new Set(selectedMovies);
    if (newSelection.has(movieId)) {
      newSelection.delete(movieId);
    } else {
      if (newSelection.size >= 5) {
        alert('Maximum 5 movies can be selected for comparison');
        return;
      }
      newSelection.add(movieId);
    }
    setSelectedMovies(newSelection);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Movie Database</h1>
          <p className="text-gray-600">
            Search, compare, and analyze movies using natural language queries
          </p>
        </div>

        {/* Natural Language Search */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
            <h2 className="text-lg font-semibold text-gray-900">Natural Language Query</h2>
          </div>
          <div className="p-6">
            <div className="flex gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder='Try: "Show me action movies with high revenue and positive sentiment"'
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="gpt-4o-mini">GPT-4o Mini</option>
                <option value="gpt-4o">GPT-4o</option>
              </select>
              <button
                onClick={handleSearch}
                disabled={loading || !query.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>

            {/* Example Queries */}
            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-2">Try these examples:</div>
              <div className="flex flex-wrap gap-2">
                {exampleQueries.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(ex)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Query Results */}
        {queryResult && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Query Results</h2>
            </div>
            <div className="p-6">
              {queryResult.success ? (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="text-sm font-medium text-blue-900 mb-1">Query Interpretation</div>
                    <div className="text-sm text-blue-800">{queryResult.explanation}</div>
                    <div className="text-xs text-blue-600 mt-2">
                      Found {queryResult.count} movies • Processing time: {queryResult.processingTime}ms
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="text-sm text-red-800">{queryResult.error || 'Query failed'}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Comparison Tool */}
        {displayMovies.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-white">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Compare Movies ({selectedMovies.size} selected)
                </h2>
                <button
                  onClick={handleCompare}
                  disabled={selectedMovies.size < 2 || compareLoading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
                >
                  {compareLoading ? 'Comparing...' : 'Compare Selected'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Comparison Results */}
        {comparisonResult && comparisonResult.success && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Comparison Analysis</h2>
            </div>
            <div className="p-6">
              {/* Summary */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <div className="text-sm font-medium text-purple-900 mb-2">Summary</div>
                <div className="text-sm text-purple-800">{comparisonResult.comparison.summary}</div>
              </div>

              {/* Comparisons */}
              <div className="space-y-4 mb-6">
                {comparisonResult.comparison.comparisons.map((comp: any, i: number) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="font-semibold text-gray-900">{comp.category}</div>
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                        Winner: {comp.winner}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700">{comp.analysis}</div>
                  </div>
                ))}
              </div>

              {/* Recommendation */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-sm font-medium text-green-900 mb-2">Recommendation</div>
                <div className="text-sm text-green-800">{comparisonResult.comparison.recommendation}</div>
              </div>

              <div className="text-xs text-gray-500 mt-4">
                Processing time: {comparisonResult.processingTime}ms
              </div>
            </div>
          </div>
        )}

        {/* Rating Prediction Modal */}
        {showRatingPrediction && showRatingPrediction.success && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Rating Prediction</h2>
                <button
                  onClick={() => setShowRatingPrediction(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className="text-sm text-gray-600 mb-2">{showRatingPrediction.movie.title}</div>
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {showRatingPrediction.prediction.predicted_rating.toFixed(1)}/10
                  </div>
                  <div className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                    {showRatingPrediction.prediction.confidence} confidence
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="text-sm font-medium text-gray-900 mb-2">Reasoning</div>
                  <div className="text-sm text-gray-700">{showRatingPrediction.prediction.reasoning}</div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium text-gray-900">Key Factors</div>
                  {showRatingPrediction.prediction.factors.map((factor: any, i: number) => (
                    <div key={i} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">{factor.factor}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          factor.impact === 'positive' ? 'bg-green-100 text-green-800' :
                          factor.impact === 'negative' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {factor.impact}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">{factor.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Movies List */}
        {displayMovies.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Movies ({displayMovies.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sentiment</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Budget</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Effectiveness</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {displayMovies.map((movie) => (
                    <tr key={movie.movieId} className={selectedMovies.has(movie.movieId) ? 'bg-purple-50' : ''}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedMovies.has(movie.movieId)}
                          onChange={() => toggleMovieSelection(movie.movieId)}
                          className="w-4 h-4 text-purple-600 rounded"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-gray-900">{movie.title}</div>
                        <div className="text-xs text-gray-500">{movie.releaseDate?.substring(0, 4)}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          movie.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                          movie.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {movie.sentiment || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {movie.budget_tier || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {movie.revenue_tier || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        {movie.production_effectiveness_score || 'N/A'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        <button
                          onClick={() => handlePredictRating(movie.movieId)}
                          disabled={predictingRatingFor === movie.movieId}
                          className={`text-xs ${
                            predictingRatingFor === movie.movieId
                              ? 'text-gray-400 cursor-wait'
                              : 'text-blue-600 hover:text-blue-800 cursor-pointer'
                          }`}
                        >
                          {predictingRatingFor === movie.movieId ? (
                            <span className="flex items-center gap-1">
                              <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Predicting...
                            </span>
                          ) : (
                            'Predict Rating'
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
