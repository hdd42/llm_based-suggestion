'use client';

import { useState, useEffect } from 'react';

export default function DataPage() {
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [model, setModel] = useState('gpt-4o-mini');
  const [strategy, setStrategy] = useState('zero-shot');
  const [batchSize, setBatchSize] = useState(15);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const response = await fetch('/api/data-prep');
      const data = await response.json();
      setProgress(data.progress);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    }
  };

  const handleReset = async () => {
    if (!confirm('Are you sure you want to reset all enrichment data? This cannot be undone.')) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/data-prep', {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setMessage(`Successfully reset ${data.moviesReset} movies and deleted ${data.metricsDeleted} metrics.`);
        setProgress(data.progress);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStartEnrichment = async () => {
    if (progress?.pending === 0) {
      alert('No pending movies to enrich. Reset data first if you want to re-run enrichment.');
      return;
    }

    if (!confirm(`Start enrichment for ${progress?.pending} movies with ${model} using ${strategy} strategy?`)) {
      return;
    }

    setLoading(true);
    setMessage('Enrichment in progress... This may take several minutes.');

    try {
      const response = await fetch('/api/data-prep', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          strategy,
          batchSize,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(
          `Enrichment complete! Processed: ${data.processed}, Failed: ${data.failed}, Time: ${(data.totalTime / 1000).toFixed(1)}s`
        );
        await fetchProgress();
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Preparation</h1>
          <p className="text-gray-600">Manage movie enrichment and data processing</p>
        </div>

        {/* Progress Card */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Enrichment Progress</h2>
          </div>
          <div className="p-6">
            {progress ? (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600">Total Movies</div>
                    <div className="text-2xl font-bold text-gray-900">{progress.total}</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600">Enriched</div>
                    <div className="text-2xl font-bold text-green-600">{progress.enriched}</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600">Pending</div>
                    <div className="text-2xl font-bold text-blue-600">{progress.pending}</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                    style={{ width: `${progress.percentage}%` }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600 text-right">
                  {progress.percentage.toFixed(1)}% complete
                </div>
              </div>
            ) : (
              <div className="text-gray-500">Loading progress...</div>
            )}
          </div>
        </div>

        {/* Enrichment Configuration */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Enrichment Configuration</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value="gpt-4o-mini">gpt-4o-mini (Fast & Cheap)</option>
                  <option value="gpt-4o">gpt-4o (Higher Quality)</option>
                  <option value="qwen">Qwen (Alternative)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Strategy</label>
                <select
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value="zero-shot">Zero-shot (No Examples)</option>
                  <option value="few-shot">Few-shot (With Examples)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Batch Size</label>
                <input
                  type="number"
                  value={batchSize}
                  onChange={(e) => setBatchSize(parseInt(e.target.value))}
                  min="1"
                  max="50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleStartEnrichment}
                disabled={loading || !progress || progress.pending === 0}
                className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Start Enrichment'}
              </button>

              <button
                onClick={handleReset}
                disabled={loading}
                className="px-6 py-3 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset All Data
              </button>

              <button
                onClick={fetchProgress}
                disabled={loading}
                className="px-6 py-3 bg-gray-600 text-white rounded-md font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Refresh Status
              </button>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {message && (
          <div
            className={`rounded-lg p-4 ${
              message.includes('Error') ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'
            }`}
          >
            {message}
          </div>
        )}

        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">About Data Enrichment</h3>
          <p className="text-blue-800 mb-4">
            The enrichment process analyzes movies using AI to generate 5 attributes:
          </p>
          <ul className="list-disc list-inside text-blue-800 space-y-1">
            <li>Sentiment analysis (positive/negative/neutral)</li>
            <li>Budget tier classification (low/medium/high)</li>
            <li>Revenue tier classification (low/medium/high)</li>
            <li>Production effectiveness score (0-100)</li>
            <li>Target audience profile</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
