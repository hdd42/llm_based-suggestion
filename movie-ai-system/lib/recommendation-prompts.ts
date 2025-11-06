/**
 * Recommendation Prompts for Different Strategies
 * Implements Chain-of-Thought, ReAct, RAG, and Hybrid approaches
 */

import type { UserProfile, EnrichedMovie, RecommendationRequest } from './types';
import { formatMovieForContext, getAvailableMovieTitles } from './rag-service';

/**
 * Generate Chain-of-Thought prompt for recommendations
 * Shows explicit reasoning steps
 */
export function generateChainOfThoughtPrompt(
  request: RecommendationRequest,
  userProfile: UserProfile | null
): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = `You are a movie recommendation expert. You provide recommendations by thinking through the problem step-by-step, showing your reasoning clearly.`;

  let userContext = '';
  if (userProfile) {
    const genres = JSON.parse(userProfile.preferred_genres || '[]');
    userContext = `
User Profile:
- Name: ${userProfile.name}
- Age: ${userProfile.age}
- Preferred Genres: ${genres.join(', ')}
- Preferred Sentiment: ${userProfile.preferred_sentiment || 'any'}
- Typical Viewing Time: ${userProfile.typical_viewing_time || 'any'}
`;
  }

  const context = {
    mood: request.mood || 'relaxed',
    timeOfDay: request.timeOfDay || 'evening',
    occasion: request.occasion || 'solo viewing',
  };

  // Get sample of available movies to constrain recommendations
  const availableMovies = getAvailableMovieTitles(100);
  const movieList = availableMovies.slice(0, 50).join(', ');

  const userPrompt = `${userContext}

Current Context:
- Mood: ${context.mood}
- Time of Day: ${context.timeOfDay}
- Occasion: ${context.occasion}

${request.query ? `User Query: "${request.query}"` : ''}

IMPORTANT: You must ONLY recommend movies from the following available titles in our database:
${movieList}

Please recommend ${request.limit || 5} movies using step-by-step reasoning:

Step 1: Analyze the user's preferences and current context
Step 2: Consider what type of movies would be most suitable
Step 3: Think about specific genre and tone combinations
Step 4: Select the best matching movies FROM THE AVAILABLE TITLES LISTED ABOVE
Step 5: Explain why each movie is a good fit

Provide your response in JSON format:
{
  "reasoning": "Your step-by-step thought process here",
  "recommendations": [
    {
      "title": "Movie Title",
      "score": 85,
      "reasons": ["reason 1", "reason 2", "reason 3"]
    }
  ]
}`;

  return { systemPrompt, userPrompt };
}

/**
 * Generate ReAct prompt for iterative reasoning
 * Think → Act → Observe loop
 */
export function generateReActPrompt(
  request: RecommendationRequest,
  userProfile: UserProfile | null,
  iteration: number = 1,
  previousObservations: string = ''
): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = `You are a movie recommendation agent that uses ReAct (Reasoning + Acting) to find the best movies.

You will Think about what to do, then Act by specifying a query, then Observe the results.
Repeat this process until you have enough information to make recommendations.

Format your response as:
THINK: [your reasoning]
ACT: [query specifications like genres, sentiment, etc.]
RECOMMEND: [only when ready to give final recommendations]`;

  let userContext = '';
  if (userProfile) {
    const genres = JSON.parse(userProfile.preferred_genres || '[]');
    userContext = `User: ${userProfile.name}, Likes: ${genres.join(', ')}`;
  }

  const userPrompt = `${userContext}

Request: ${request.query || `Find movies for ${request.mood} mood, ${request.timeOfDay}, ${request.occasion}`}

${previousObservations ? `Previous Observations:\n${previousObservations}\n` : ''}

This is iteration ${iteration}. What do you want to do next?`;

  return { systemPrompt, userPrompt };
}

/**
 * Generate RAG prompt with retrieved context
 * Uses similar movies as context
 */
export function generateRAGPrompt(
  request: RecommendationRequest,
  userProfile: UserProfile | null,
  userHistory: EnrichedMovie[],
  similarMovies: EnrichedMovie[]
): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = `You are a movie recommendation expert. You have access to the user's viewing history and a database of similar movies. Use this context to make personalized recommendations.`;

  let userContext = '';
  if (userProfile) {
    const genres = JSON.parse(userProfile.preferred_genres || '[]');
    userContext = `User Profile: ${userProfile.name}, Age ${userProfile.age}, Likes ${genres.join(', ')}`;
  }

  // Format user history
  const historyText = userHistory.length > 0
    ? userHistory.slice(0, 5).map(m => `- ${m.title} (${m.sentiment || 'N/A'} sentiment, ${extractGenres(m.genres).join(', ')})`).join('\n')
    : 'No viewing history available';

  // Format similar movies
  const similarText = similarMovies.slice(0, 10).map((m, i) =>
    `${i + 1}. ${formatMovieForContext(m)}`
  ).join('\n\n');

  const userPrompt = `${userContext}

User's Recent Viewing History:
${historyText}

Available Movies to Recommend:
${similarText}

Current Context:
- Mood: ${request.mood || 'any'}
- Time: ${request.timeOfDay || 'any'}
- Occasion: ${request.occasion || 'any'}

${request.query ? `User Query: "${request.query}"\n` : ''}

IMPORTANT: You must ONLY recommend movies from the "Available Movies to Recommend" list above.
Do NOT recommend movies that are not in the list.

Based on the user's history and the available movies, recommend the top ${request.limit || 5} movies.

Respond in JSON format:
{
  "recommendations": [
    {
      "title": "Movie Title",
      "score": 85,
      "reasons": ["matches user's genre preference", "similar to their favorites", "appropriate for context"]
    }
  ]
}`;

  return { systemPrompt, userPrompt };
}

/**
 * Generate Hybrid prompt (RAG + Chain-of-Thought)
 * Best of both worlds: retrieval + explicit reasoning
 */
export function generateHybridPrompt(
  request: RecommendationRequest,
  userProfile: UserProfile | null,
  userHistory: EnrichedMovie[],
  similarMovies: EnrichedMovie[]
): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = `You are a movie recommendation expert who combines retrieval-based and reasoning-based approaches. First, you analyze the retrieved context, then think step-by-step to make the best recommendations.`;

  let userContext = '';
  if (userProfile) {
    const genres = JSON.parse(userProfile.preferred_genres || '[]');
    userContext = `User: ${userProfile.name}, ${userProfile.age} years old, Prefers ${genres.join(', ')}`;
  }

  const historyText = userHistory.length > 0
    ? userHistory.slice(0, 5).map(m => `- ${m.title}`).join('\n')
    : 'No history';

  const similarText = similarMovies.slice(0, 8).map((m, i) =>
    `${i + 1}. ${m.title} - ${m.sentiment || 'N/A'} (${extractGenres(m.genres).slice(0, 3).join(', ')})`
  ).join('\n');

  const userPrompt = `${userContext}

User's Favorites:
${historyText}

Available Options:
${similarText}

Context: ${request.mood || 'relaxed'} mood, ${request.timeOfDay || 'evening'}, ${request.occasion || 'solo'}
${request.query ? `\nRequest: "${request.query}"` : ''}

IMPORTANT: You must ONLY recommend movies from the "Available Options" list above.
Do NOT recommend any movies that are not in the list.

Think step-by-step:
1. What patterns do you see in the user's favorites?
2. How does the current context affect the recommendation?
3. Which available movies best match?
4. Why are these the best choices?

Respond in JSON:
{
  "reasoning": "Your step-by-step analysis",
  "recommendations": [
    {
      "title": "Movie Title",
      "score": 90,
      "reasons": ["reason 1", "reason 2"]
    }
  ]
}`;

  return { systemPrompt, userPrompt };
}

/**
 * Helper: Extract genres from JSON string
 */
function extractGenres(genresJson: string | null): string[] {
  if (!genresJson) return [];
  try {
    const parsed = JSON.parse(genresJson);
    if (Array.isArray(parsed)) {
      return parsed.map((g: any) => g.name || g).filter(Boolean);
    }
  } catch (e) {
    // Ignore
  }
  return [];
}
