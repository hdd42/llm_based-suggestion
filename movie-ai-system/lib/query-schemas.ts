/**
 * JSON Schemas for Natural Language Query and Comparison
 */

/**
 * Schema for parsing natural language queries into structured filters
 */
export const queryParserSchema = {
  name: 'query_parser',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      explanation: {
        type: 'string',
        description: 'Brief explanation of how the query was interpreted',
      },
      filters: {
        type: 'object',
        properties: {
          genres: {
            type: 'array',
            items: { type: 'string' },
            description: 'List of genres to filter by (empty array if not specified)',
          },
          sentiment: {
            type: 'string',
            description: 'Sentiment filter (empty string if not specified)',
          },
          budget_tier: {
            type: 'string',
            description: 'Budget tier filter (empty string if not specified)',
          },
          revenue_tier: {
            type: 'string',
            description: 'Revenue tier filter (empty string if not specified)',
          },
          min_effectiveness: {
            type: ['number', 'null'],
            description: 'Minimum production effectiveness score (0-100), null if not specified',
          },
          max_effectiveness: {
            type: ['number', 'null'],
            description: 'Maximum production effectiveness score (0-100), null if not specified',
          },
          target_audience: {
            type: 'array',
            items: { type: 'string' },
            description: 'Target audience keywords (empty array if not specified)',
          },
        },
        required: ['genres', 'sentiment', 'budget_tier', 'revenue_tier', 'min_effectiveness', 'max_effectiveness', 'target_audience'],
        additionalProperties: false,
      },
      limit: {
        type: 'number',
        description: 'Maximum number of results to return',
      },
    },
    required: ['explanation', 'filters', 'limit'],
    additionalProperties: false,
  },
};

/**
 * Schema for movie comparison analysis
 */
export const movieComparisonSchema = {
  name: 'movie_comparison',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      summary: {
        type: 'string',
        description: 'Overall summary of the comparison',
      },
      comparisons: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              description: 'Category being compared (e.g., Budget, Revenue, Production Effectiveness)',
            },
            analysis: {
              type: 'string',
              description: 'Detailed analysis for this category',
            },
            winner: {
              type: 'string',
              description: 'Which movie performs better in this category',
            },
          },
          required: ['category', 'analysis', 'winner'],
          additionalProperties: false,
        },
      },
      recommendation: {
        type: 'string',
        description: 'Overall recommendation or conclusion',
      },
    },
    required: ['summary', 'comparisons', 'recommendation'],
    additionalProperties: false,
  },
};

/**
 * Schema for rating prediction
 */
export const ratingPredictionSchema = {
  name: 'rating_prediction',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      predicted_rating: {
        type: 'number',
        description: 'Predicted rating out of 10',
      },
      confidence: {
        type: 'string',
        enum: ['high', 'medium', 'low'],
        description: 'Confidence level in the prediction',
      },
      reasoning: {
        type: 'string',
        description: 'Explanation of why this rating was predicted',
      },
      factors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            factor: {
              type: 'string',
              description: 'Factor influencing the rating (e.g., budget, genre, sentiment)',
            },
            impact: {
              type: 'string',
              enum: ['positive', 'negative', 'neutral'],
              description: 'Impact of this factor on the rating',
            },
            description: {
              type: 'string',
              description: 'Explanation of this factor\'s impact',
            },
          },
          required: ['factor', 'impact', 'description'],
          additionalProperties: false,
        },
      },
    },
    required: ['predicted_rating', 'confidence', 'reasoning', 'factors'],
    additionalProperties: false,
  },
};
