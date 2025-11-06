/**
 * Settings page - Configuration and preferences
 */

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">System configuration and LLM parameters</p>
        </div>

        <div className="space-y-6">
          {/* Section 1: Data Enrichment Configuration */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
              <h2 className="text-xl font-bold text-gray-900">1. Data Enrichment Configuration</h2>
              <p className="text-sm text-gray-600 mt-1">Settings for LLM-based movie data enrichment</p>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {/* API Configuration */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2">API</span>
                    API Configuration
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">OPENAI_API_KEY</span>
                      <span className="text-gray-900">sk-proj-***************</span>
                    </div>
                  </div>
                </div>

                {/* Default Enrichment Settings */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-2">DEFAULTS</span>
                    Default Enrichment Settings
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                      <div className="text-xs text-blue-600 font-medium mb-1">Model</div>
                      <div className="text-lg font-bold text-blue-900">gpt-4o-mini</div>
                      <div className="text-xs text-blue-700 mt-1">From .env.local</div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                      <div className="text-xs text-purple-600 font-medium mb-1">Strategy</div>
                      <div className="text-lg font-bold text-purple-900">zero-shot</div>
                      <div className="text-xs text-purple-700 mt-1">From .env.local</div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
                      <div className="text-xs text-green-600 font-medium mb-1">Batch Size</div>
                      <div className="text-lg font-bold text-green-900">5</div>
                      <div className="text-xs text-green-700 mt-1">Movies per batch</div>
                    </div>
                  </div>
                </div>

                {/* LLM Parameters */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded mr-2">LLM</span>
                    LLM Parameters
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-xs text-gray-600 font-medium">Temperature</div>
                          <div className="text-2xl font-bold text-gray-900">0.3</div>
                        </div>
                        <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded">Low</span>
                      </div>
                      <div className="text-xs text-gray-600 mt-2">Lower temperature for consistent outputs</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-xs text-gray-600 font-medium">Max Tokens</div>
                          <div className="text-2xl font-bold text-gray-900">4,000</div>
                        </div>
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Standard</span>
                      </div>
                      <div className="text-xs text-gray-600 mt-2">Maximum response length per request</div>
                    </div>
                  </div>
                </div>

                {/* Enrichment Attributes */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mr-2">ATTRIBUTES</span>
                    Enrichment Attributes
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">sentiment</span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">budget_tier</span>
                      <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">revenue_tier</span>
                      <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">production_effectiveness</span>
                      <span className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm font-medium">target_audience</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-3">These attributes are extracted from movie data using LLM analysis</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Recommendation System Configuration */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-white">
              <h2 className="text-xl font-bold text-gray-900">2. Recommendation System Configuration</h2>
              <p className="text-sm text-gray-600 mt-1">Settings for LLM-based movie recommendations</p>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {/* Model Selection */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2">MODEL</span>
                    Recommendation Model
                  </h3>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                    <div className="text-sm text-blue-600 font-medium mb-1">Current Model</div>
                    <div className="text-2xl font-bold text-blue-900 mb-2">gpt-4o-mini</div>
                    <div className="text-xs text-blue-700">Used across all recommendation strategies</div>
                  </div>
                </div>

                {/* Strategy-Specific Temperatures */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded mr-2">TEMPERATURE</span>
                    Temperature by Strategy
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
                      <div className="text-xs text-orange-600 font-medium mb-1">Chain-of-Thought</div>
                      <div className="text-3xl font-bold text-orange-900">0.7</div>
                      <div className="text-xs text-orange-700 mt-1">Balanced reasoning</div>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border border-red-200">
                      <div className="text-xs text-red-600 font-medium mb-1">ReAct</div>
                      <div className="text-3xl font-bold text-red-900">0.7</div>
                      <div className="text-xs text-red-700 mt-1">Iterative thinking</div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
                      <div className="text-xs text-green-600 font-medium mb-1">RAG</div>
                      <div className="text-3xl font-bold text-green-900">0.6</div>
                      <div className="text-xs text-green-700 mt-1">Context-focused</div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                      <div className="text-xs text-purple-600 font-medium mb-1">Hybrid</div>
                      <div className="text-3xl font-bold text-purple-900">0.7</div>
                      <div className="text-xs text-purple-700 mt-1">RAG + CoT</div>
                    </div>
                  </div>
                </div>

                {/* Strategy-Specific Settings */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-2">STRATEGY</span>
                    Strategy-Specific Settings
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600 font-medium mb-1">ReAct Iterations</div>
                      <div className="text-2xl font-bold text-gray-900">3</div>
                      <div className="text-xs text-gray-600 mt-1">Max think-act cycles</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600 font-medium mb-1">RAG Context</div>
                      <div className="text-2xl font-bold text-gray-900">10</div>
                      <div className="text-xs text-gray-600 mt-1">Movies in context</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600 font-medium mb-1">Hybrid Context</div>
                      <div className="text-2xl font-bold text-gray-900">8</div>
                      <div className="text-xs text-gray-600 mt-1">Movies in context</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600 font-medium mb-1">Default Limit</div>
                      <div className="text-2xl font-bold text-gray-900">5</div>
                      <div className="text-xs text-gray-600 mt-1">Recommendations</div>
                    </div>
                  </div>
                </div>

                {/* Model Pricing */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mr-2">PRICING</span>
                    Model Pricing (per 1M tokens)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Model</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Input</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Output</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Provider</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        <tr>
                          <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">gpt-4o-mini</td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-600">$0.15</td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-600">$0.60</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">OpenAI</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">gpt-4o</td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-600">$2.50</td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-600">$10.00</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">OpenAI</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">qwen</td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-600">$0.10</td>
                          <td className="px-4 py-3 whitespace-nowrap text-gray-600">$0.40</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">Alternative</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Advanced Features */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded mr-2">ADVANCED</span>
                    Advanced Features
                  </h3>
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-indigo-900">Structured Outputs Enabled</div>
                        <div className="text-xs text-indigo-700 mt-1">Using OpenAI JSON Schema mode for guaranteed valid responses (Chain-of-Thought, RAG, Hybrid)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: System Information */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <h2 className="text-xl font-bold text-gray-900">3. System Information</h2>
              <p className="text-sm text-gray-600 mt-1">Database and environment details</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Database</h3>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="text-sm text-gray-600">Location</div>
                    <div className="font-mono text-sm text-gray-900 mt-1">../db/movies.db</div>
                    <div className="text-xs text-gray-500 mt-2">SQLite (better-sqlite3) - Synchronous access</div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Environment</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600">Framework</div>
                      <div className="text-lg font-semibold text-gray-900">Next.js 16</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600">Total Movies</div>
                      <div className="text-lg font-semibold text-gray-900">45,430</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600">Enrichment Set</div>
                      <div className="text-lg font-semibold text-gray-900">100 movies</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="text-xs text-gray-600">Sample Users</div>
                      <div className="text-lg font-semibold text-gray-900">3 profiles</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Sample User Profiles</h3>
                  <div className="space-y-4">
                    {/* User 1: Sarah Chen */}
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold text-blue-900 text-lg">Sarah Chen</div>
                          <div className="text-xs text-blue-700">User ID: 1 • Age: 28 • Female</div>
                        </div>
                        <span className="bg-blue-200 text-blue-900 text-xs px-2 py-1 rounded-full font-medium">Active</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <div>
                          <div className="text-xs text-blue-600 font-medium mb-1">Preferred Genres</div>
                          <div className="flex flex-wrap gap-1">
                            <span className="bg-white text-blue-800 px-2 py-0.5 rounded text-xs">Action</span>
                            <span className="bg-white text-blue-800 px-2 py-0.5 rounded text-xs">Sci-Fi</span>
                            <span className="bg-white text-blue-800 px-2 py-0.5 rounded text-xs">Thriller</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-blue-600 font-medium mb-1">Preferences</div>
                          <div className="text-xs text-blue-900">
                            <div>• Sentiment: Positive</div>
                            <div>• Budget: High-tier productions</div>
                            <div>• Viewing: Weekend evenings</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* User 2: Mike Rodriguez */}
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold text-purple-900 text-lg">Mike Rodriguez</div>
                          <div className="text-xs text-purple-700">User ID: 2 • Age: 45 • Male</div>
                        </div>
                        <span className="bg-purple-200 text-purple-900 text-xs px-2 py-1 rounded-full font-medium">Active</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <div>
                          <div className="text-xs text-purple-600 font-medium mb-1">Preferred Genres</div>
                          <div className="flex flex-wrap gap-1">
                            <span className="bg-white text-purple-800 px-2 py-0.5 rounded text-xs">Drama</span>
                            <span className="bg-white text-purple-800 px-2 py-0.5 rounded text-xs">Crime</span>
                            <span className="bg-white text-purple-800 px-2 py-0.5 rounded text-xs">History</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-purple-600 font-medium mb-1">Preferences</div>
                          <div className="text-xs text-purple-900">
                            <div>• Sentiment: Neutral</div>
                            <div>• Budget: Medium-tier productions</div>
                            <div>• Viewing: Late evening</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* User 3: Emma Taylor */}
                    <div className="bg-gradient-to-r from-pink-50 to-pink-100 rounded-lg p-4 border border-pink-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold text-pink-900 text-lg">Emma Taylor</div>
                          <div className="text-xs text-pink-700">User ID: 3 • Age: 35 • Female</div>
                        </div>
                        <span className="bg-pink-200 text-pink-900 text-xs px-2 py-1 rounded-full font-medium">Active</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <div>
                          <div className="text-xs text-pink-600 font-medium mb-1">Preferred Genres</div>
                          <div className="flex flex-wrap gap-1">
                            <span className="bg-white text-pink-800 px-2 py-0.5 rounded text-xs">Animation</span>
                            <span className="bg-white text-pink-800 px-2 py-0.5 rounded text-xs">Family</span>
                            <span className="bg-white text-pink-800 px-2 py-0.5 rounded text-xs">Comedy</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-pink-600 font-medium mb-1">Preferences</div>
                          <div className="text-xs text-pink-900">
                            <div>• Sentiment: Positive</div>
                            <div>• Budget: High-tier productions</div>
                            <div>• Viewing: Weekend morning</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-3">These profiles are used for RAG and Hybrid recommendation strategies</p>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Notes */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Configuration Notes</h3>
            <ul className="list-disc list-inside text-blue-800 space-y-1 text-sm">
              <li>All settings are currently read-only for demonstration purposes</li>
              <li>API keys and defaults are configured in <code className="bg-blue-100 px-1 rounded">.env.local</code></li>
              <li>Restart the development server after changing environment variables</li>
              <li>Model selection and batch size can be adjusted on the Data page</li>
              <li>Recommendation strategy is selected per request on the Recommend page</li>
              <li>Cost estimates are based on token usage tracked in the Metrics page</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
