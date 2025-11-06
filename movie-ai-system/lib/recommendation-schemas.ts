/**
 * JSON Schemas for Structured Outputs
 * Guarantees valid JSON responses from LLM
 */

/**
 * Schema for Chain-of-Thought recommendations
 */
export const chainOfThoughtSchema = {
  name: 'chain_of_thought_recommendations',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      reasoning: {
        type: 'string',
        description: 'Step-by-step reasoning process for the recommendations',
      },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Movie title',
            },
            score: {
              type: 'number',
              description: 'Recommendation score from 0-100',
            },
            reasons: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'List of reasons for recommending this movie',
            },
          },
          required: ['title', 'score', 'reasons'],
          additionalProperties: false,
        },
      },
    },
    required: ['reasoning', 'recommendations'],
    additionalProperties: false,
  },
};

/**
 * Schema for ReAct recommendations
 */
export const reactRecommendationSchema = {
  name: 'react_recommendations',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Movie title',
            },
            score: {
              type: 'number',
              description: 'Recommendation score from 0-100',
            },
            reasons: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'List of reasons for recommending this movie',
            },
          },
          required: ['title', 'score', 'reasons'],
          additionalProperties: false,
        },
      },
    },
    required: ['recommendations'],
    additionalProperties: false,
  },
};

/**
 * Schema for RAG recommendations
 */
export const ragRecommendationSchema = {
  name: 'rag_recommendations',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      reasoning: {
        type: 'string',
        description: 'Explanation of how user history influenced recommendations',
      },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Movie title',
            },
            score: {
              type: 'number',
              description: 'Recommendation score from 0-100',
            },
            reasons: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'List of reasons for recommending this movie',
            },
          },
          required: ['title', 'score', 'reasons'],
          additionalProperties: false,
        },
      },
    },
    required: ['reasoning', 'recommendations'],
    additionalProperties: false,
  },
};

/**
 * Schema for Hybrid recommendations
 */
export const hybridRecommendationSchema = ragRecommendationSchema; // Same structure as RAG
