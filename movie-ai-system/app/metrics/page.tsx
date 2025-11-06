'use client';

import { useState, useEffect } from 'react';

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [selectedStrategy, setSelectedStrategy] = useState<string>('all');
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, [selectedModel, selectedStrategy]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(fetchMetrics, 5000); // Refresh every 5s
      return () => clearInterval(interval);
    }
  }, [autoRefresh, selectedModel, selectedStrategy]);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('view', 'overview');
      if (selectedModel !== 'all') params.set('model', selectedModel);
      if (selectedStrategy !== 'all') params.set('strategy', selectedStrategy);

      const response = await fetch(`/api/metrics?${params}`);
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !metrics) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-500">Loading metrics...</div>
          </div>
        </div>
      </main>
    );
  }

  const overview = metrics?.overview || {};
  const byModel = metrics?.byModel || [];
  const byStrategy = metrics?.byStrategy || [];
  const byAttribute = metrics?.byAttribute || [];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Performance Metrics</h1>
          <p className="text-gray-600">LLM performance tracking and cost analysis</p>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">All Models</option>
                  <option value="gpt-4o-mini">gpt-4o-mini</option>
                  <option value="gpt-4o">gpt-4o</option>
                  <option value="qwen">Qwen</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Strategy
                </label>
                <select
                  value={selectedStrategy}
                  onChange={(e) => setSelectedStrategy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">All Strategies</option>
                  <option value="chain-of-thought">Chain-of-Thought</option>
                  <option value="react">ReAct</option>
                  <option value="rag">RAG</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="query-parsing">Query Parsing</option>
                  <option value="comparison">Comparison</option>
                  <option value="prediction">Rating Prediction</option>
                  <option value="enrichment">Data Enrichment</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Actions
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={fetchMetrics}
                    disabled={loading}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400 transition-colors"
                  >
                    {loading ? 'Refreshing...' : 'Refresh'}
                  </button>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(e) => setAutoRefresh(e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700">Auto-refresh (5s)</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-50 rounded-lg shadow p-6 border-l-4 border-gray-500">
            <div className="text-sm text-gray-600 mb-1">Total Calls</div>
            <div className="text-3xl font-bold text-gray-900">{overview.totalCalls || 0}</div>
          </div>

          <div className="bg-green-50 rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="text-sm text-gray-600 mb-1">Success Rate</div>
            <div className="text-3xl font-bold text-green-600">
              {overview.successRate?.toFixed(1) || 0}%
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="text-sm text-gray-600 mb-1">Avg Latency</div>
            <div className="text-3xl font-bold text-blue-600">
              {overview.avgLatency ? `${overview.avgLatency.toFixed(0)}ms` : '-'}
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="text-sm text-gray-600 mb-1">Total Cost</div>
            <div className="text-3xl font-bold text-purple-600">
              ${overview.totalCost?.toFixed(4) || '0.0000'}
            </div>
          </div>
        </div>

        {overview.totalCalls === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 mb-4">No metrics available yet.</p>
            <p className="text-sm text-gray-400">
              Run data enrichment or make some recommendations to see metrics here.
            </p>
          </div>
        ) : (
          <>
            {/* Metrics by Model */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Performance by Model</h2>
              </div>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Model
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Calls
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Success Rate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Avg Latency
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Avg TTFT
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Total Cost
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {byModel.map((row: any) => (
                        <tr key={row.model} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                            {row.model || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">{row.calls || 0}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.successRate?.toFixed(1) || 0}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.avgLatency?.toFixed(0) || 0}ms
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.avgTTFT?.toFixed(0) || 0}ms
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            ${row.totalCost?.toFixed(4) || '0.0000'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Metrics by Strategy */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Performance by Strategy</h2>
              </div>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Strategy
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Calls
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Success Rate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Avg Latency
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Avg TTFT
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Total Cost
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {byStrategy.map((row: any) => (
                        <tr key={row.strategy} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                            {row.strategy || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">{row.calls || 0}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.successRate?.toFixed(1) || 0}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.avgLatency?.toFixed(0) || 0}ms
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.avgTTFT?.toFixed(0) || 0}ms
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            ${row.totalCost?.toFixed(4) || '0.0000'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Metrics by Attribute */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Performance by Attribute</h2>
              </div>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Attribute
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Calls
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Success Rate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Avg Latency
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Avg Tokens
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Total Cost
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {byAttribute.map((row: any) => (
                        <tr key={row.attribute} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                            {row.attribute?.replace(/_/g, ' ') || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">{row.calls || 0}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.successRate?.toFixed(1) || 0}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.avgLatency?.toFixed(0) || 0}ms
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            {row.avgTokens?.toLocaleString() || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            ${row.totalCost?.toFixed(4) || '0.0000'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
