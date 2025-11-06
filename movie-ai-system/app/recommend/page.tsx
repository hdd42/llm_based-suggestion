'use client';

import { useState, useEffect } from 'react';
import type { UserProfile, RecommendationResponse, MovieRecommendation, ReasoningStep } from '@/lib/types';

export default function RecommendPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [strategy, setStrategy] = useState<string>('chain-of-thought');
  const [model, setModel] = useState('gpt-4o-mini');
  const [mood, setMood] = useState('relaxed');
  const [timeOfDay, setTimeOfDay] = useState('evening');
  const [occasion, setOccasion] = useState('solo');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResponse | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
        if (data.users.length > 0) {
          setSelectedUser(data.users[0].userId);
        }
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleGetRecommendations = async () => {
    setLoading(true);
    setResult(null);

    try {
      const requestBody: any = {
        strategy,
        model,
        mood,
        timeOfDay,
        occasion,
        limit: 5,
      };

      if (query.trim()) {
        requestBody.query = query.trim();
      }

      if (strategy === 'rag' || strategy === 'hybrid') {
        if (!selectedUser) {
          alert('Please select a user for RAG/Hybrid strategy');
          setLoading(false);
          return;
        }
        requestBody.userId = selectedUser;
      } else if (selectedUser) {
        requestBody.userId = selectedUser;
      }

      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Failed to get recommendations:', error);
      setResult({
        success: false,
        recommendations: [],
        strategy: strategy as any,
        processingTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedUserProfile = users.find(u => u.userId === selectedUser);

  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Movie Recommendations</h1>
          <p className="text-gray-600">
            Get personalized movie recommendations using advanced prompting strategies
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Configuration */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Configuration</h2>

              {/* User Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User Profile
                </label>
                <select
                  value={selectedUser || ''}
                  onChange={(e) => setSelectedUser(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {users.map((user) => (
                    <option key={user.userId} value={user.userId}>
                      {user.name} ({user.age})
                    </option>
                  ))}
                </select>
                {selectedUserProfile && (
                  <div className="mt-2 text-xs text-gray-600">
                    <div>Likes: {JSON.parse(selectedUserProfile.preferred_genres || '[]').join(', ')}</div>
                  </div>
                )}
              </div>

              {/* Strategy Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Strategy
                </label>
                <select
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="chain-of-thought">Chain-of-Thought</option>
                  <option value="react">ReAct</option>
                  <option value="rag">RAG</option>
                  <option value="hybrid">Hybrid (RAG + CoT)</option>
                </select>
                <div className="mt-1 text-xs text-gray-500">
                  {strategy === 'chain-of-thought' && 'Step-by-step reasoning'}
                  {strategy === 'react' && 'Iterative think-act-observe'}
                  {strategy === 'rag' && 'Retrieval-based (requires user)'}
                  {strategy === 'hybrid' && 'Best of both worlds'}
                </div>
              </div>

              {/* Model Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="gpt-4o-mini">GPT-4o Mini (faster, lower cost)</option>
                  <option value="gpt-4o">GPT-4o (more capable, higher cost)</option>
                </select>
                <div className="mt-1 text-xs text-gray-500">
                  {model === 'gpt-4o-mini' && 'Cost-effective, good for most tasks'}
                  {model === 'gpt-4o' && 'Best quality, higher latency and cost'}
                </div>
              </div>

              {/* Context */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Mood</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="excited">Excited</option>
                  <option value="relaxed">Relaxed</option>
                  <option value="sad">Sad</option>
                  <option value="happy">Happy</option>
                  <option value="thoughtful">Thoughtful</option>
                  <option value="stressed">Stressed</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Time of Day</label>
                <select
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="late_night">Late Night</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Occasion</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="solo">Solo Viewing</option>
                  <option value="date">Date Night</option>
                  <option value="family">Family Time</option>
                  <option value="friends">With Friends</option>
                </select>
              </div>

              {/* Natural Language Query */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Request (Optional)
                </label>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., I want something exciting but not too violent"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleGetRecommendations}
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Getting Recommendations...' : 'Get Recommendations'}
              </button>
            </div>
          </div>

          {/* Right Panel - Results */}
          <div className="lg:col-span-2">
            {!result && !loading && (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-500">Configure settings and click "Get Recommendations" to start</p>
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <div className="text-gray-500">Processing recommendations...</div>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                {/* Reasoning */}
                {result.reasoning && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">Reasoning Process</h3>
                    {typeof result.reasoning === 'string' ? (
                      <p className="text-blue-800 whitespace-pre-wrap">{result.reasoning}</p>
                    ) : (
                      <div className="space-y-2">
                        {(result.reasoning as ReasoningStep[]).map((step) => (
                          <div key={step.step} className="text-sm">
                            <span className="font-medium text-blue-900">
                              Step {step.step} ({step.type}):
                            </span>
                            <span className="text-blue-800 ml-2">{step.content}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Recommendations */}
                {result.success && result.recommendations.length > 0 ? (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Recommended Movies ({result.recommendations.length})
                    </h3>
                    <div className="space-y-4">
                      {result.recommendations.map((rec, index) => (
                        <MovieCard key={index} recommendation={rec} rank={index + 1} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <p className="text-red-800">
                      {result.error || 'No recommendations found'}
                    </p>
                  </div>
                )}

                {/* Metadata */}
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                  <div className="flex flex-wrap gap-4">
                    <span>Strategy: <span className="font-medium">{result.strategy}</span></span>
                    {result.model && <span>Model: <span className="font-medium">{result.model}</span></span>}
                    <span>Processing Time: <span className="font-medium">{result.processingTime}ms</span></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function MovieCard({ recommendation, rank }: { recommendation: MovieRecommendation; rank: number }) {
  const { movie, score, reasons } = recommendation;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-gray-400">#{rank}</span>
            <h4 className="text-xl font-semibold text-gray-900">{movie.title}</h4>
          </div>
          <p className="text-sm text-gray-600 mt-1">{movie.overview?.substring(0, 200)}...</p>
        </div>
        <div className="ml-4">
          <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
            Score: {score}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        <div className="text-sm">
          <span className="text-gray-500">Sentiment:</span>
          <span className="ml-1 font-medium">{movie.sentiment || 'N/A'}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-500">Budget:</span>
          <span className="ml-1 font-medium">{movie.budget_tier || 'N/A'}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-500">Revenue:</span>
          <span className="ml-1 font-medium">{movie.revenue_tier || 'N/A'}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-500">Effectiveness:</span>
          <span className="ml-1 font-medium">{movie.production_effectiveness_score || 'N/A'}/100</span>
        </div>
      </div>

      <div>
        <div className="text-sm font-medium text-gray-700 mb-2">Why this movie:</div>
        <ul className="list-disc list-inside space-y-1">
          {reasons.map((reason, i) => (
            <li key={i} className="text-sm text-gray-600">{reason}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
