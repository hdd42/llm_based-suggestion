/**
 * Prompting strategies for movie enrichment
 * Supports zero-shot, few-shot, and chain-of-thought approaches
 */

import type { Movie, PromptStrategy, EnrichmentAttribute } from './types';

/**
 * System prompt for movie enrichment
 */
const SYSTEM_PROMPT = `You are a movie analysis expert. You analyze movies based on their descriptions, budget, revenue, and other metadata. Provide accurate, concise, and well-reasoned responses in JSON format.`;

/**
 * Few-shot examples for different attributes
 */
const FEW_SHOT_EXAMPLES = {
  sentiment: `Example 1:
Movie: "The Shawshank Redemption"
Overview: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency."
Analysis: While the setting is a prison (negative context), the themes of hope, friendship, and redemption are overwhelmingly positive.
Result: {"sentiment": "positive", "score": 0.85}

Example 2:
Movie: "Se7en"
Overview: "Two detectives hunt a serial killer who uses the seven deadly sins as his motives."
Analysis: Dark thriller about serial murders with grim themes throughout.
Result: {"sentiment": "negative", "score": 0.9}

Example 3:
Movie: "The Terminal"
Overview: "An Eastern European tourist becomes stuck in a New York airport terminal after his country's government collapses."
Analysis: Bittersweet comedy-drama mixing challenging circumstances with humor and heart.
Result: {"sentiment": "neutral", "score": 0.6}`, 

  budget_tier: `Example 1:
Movie: "Avatar"
Budget: $237,000,000
Analysis: Budget over $200M is clearly a major blockbuster production.
Result: {"tier": "high"}

Example 2:
Movie: "Lost in Translation"
Budget: $4,000,000
Analysis: Budget under $6M indicates independent/small studio production.
Result: {"tier": "low"}

Example 3:
Movie: "The Departed"
Budget: $90,000,000
Analysis: Budget between $40M-$200M indicates mid-to-large studio film.
Result: {"tier": "medium"}`,

  production_effectiveness: `Example 1:
Movie: "Paranormal Activity"
Budget: $15,000
Revenue: $193,355,800
Analysis: Tiny budget with massive revenue = exceptional ROI. High effectiveness.
Result: {"score": 98}

Example 2:
Movie: "John Carter"
Budget: $250,000,000
Revenue: $284,139,100
Analysis: Huge budget with minimal profit. Poor effectiveness.
Result: {"score": 25}

Example 3:
Movie: "The Social Network"
Budget: $40,000,000
Revenue: $224,920,315
Analysis: Good ROI (5.6x) for quality drama. Strong effectiveness.
Result: {"score": 82}`,
};

/**
 * Generate prompt for sentiment analysis
 */
export function generateSentimentPrompt(movie: Movie, strategy: PromptStrategy): {
  systemPrompt: string;
  userPrompt: string;
} {
  const baseAnalysis = `Analyze the sentiment of this movie's overview:

Movie: "${movie.title}"
Overview: "${movie.overview}"

Determine if the overall tone is positive, negative, or neutral. Consider themes, emotional content, and narrative arc.

Respond in JSON format:
{
  "sentiment": "positive" | "negative" | "neutral",
  "score": 0.0 to 1.0  // confidence score
}`;

  if (strategy === 'few-shot') {
    return {
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: `${FEW_SHOT_EXAMPLES.sentiment}\n\nNow analyze this movie:\n\n${baseAnalysis}`,
    };
  }

  return {
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: baseAnalysis,
  };
}

/**
 * Generate prompt for budget tier categorization
 */
export function generateBudgetTierPrompt(movie: Movie, strategy: PromptStrategy): {
  systemPrompt: string;
  userPrompt: string;
} {
  const baseAnalysis = `Categorize this movie's budget into a tier:

Movie: "${movie.title}"
Budget: $${movie.budget.toLocaleString()}

Tier Guidelines:
- Low: Under $6,000,000 (indie/small productions)
- Medium: $6,000,000 - $40,000,000 (mid-tier studio films)
- High: Over $40,000,000 (major blockbusters)

Respond in JSON format:
{
  "tier": "low" | "medium" | "high"
}`;

  if (strategy === 'few-shot') {
    return {
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: `${FEW_SHOT_EXAMPLES.budget_tier}\n\nNow analyze this movie:\n\n${baseAnalysis}`,
    };
  }

  return {
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: baseAnalysis,
  };
}

/**
 * Generate prompt for revenue tier categorization
 */
export function generateRevenueTierPrompt(movie: Movie, strategy: PromptStrategy): {
  systemPrompt: string;
  userPrompt: string;
} {
  const baseAnalysis = `Categorize this movie's box office revenue into a tier:

Movie: "${movie.title}"
Revenue: $${movie.revenue.toLocaleString()}

Tier Guidelines:
- Low: Under $6,000,000 (limited release/poor performance)
- Medium: $6,000,000 - $88,000,000 (moderate success)
- High: Over $88,000,000 (major commercial success)

Respond in JSON format:
{
  "tier": "low" | "medium" | "high"
}`;

  if (strategy === 'few-shot') {
    return {
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: `Similar tier analysis as budget examples, but for revenue.\n\n${baseAnalysis}`,
    };
  }

  return {
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: baseAnalysis,
  };
}

/**
 * Generate prompt for production effectiveness score
 */
export function generateEffectivenessPrompt(movie: Movie, strategy: PromptStrategy): {
  systemPrompt: string;
  userPrompt: string;
} {
  const roi = movie.revenue > 0 && movie.budget > 0 ? (movie.revenue - movie.budget) / movie.budget : 0;

  const baseAnalysis = `Calculate a production effectiveness score (0-100) for this movie:

Movie: "${movie.title}"
Budget: $${movie.budget.toLocaleString()}
Revenue: $${movie.revenue.toLocaleString()}
ROI: ${(roi * 100).toFixed(1)}%

Consider:
- Return on investment (primary factor)
- Absolute profit amount
- Budget efficiency
- Commercial success relative to investment

Score Guidelines:
- 90-100: Exceptional (high ROI, massive success)
- 70-89: Very good (strong profit, good ROI)
- 50-69: Moderate (profitable but not outstanding)
- 30-49: Poor (minimal profit or loss)
- 0-29: Very poor (significant loss)

Respond in JSON format:
{
  "score": 0 to 100  // integer
}`;

  if (strategy === 'few-shot') {
    return {
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: `${FEW_SHOT_EXAMPLES.production_effectiveness}\n\nNow analyze this movie:\n\n${baseAnalysis}`,
    };
  }

  return {
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: baseAnalysis,
  };
}

/**
 * Generate prompt for target audience analysis
 */
export function generateTargetAudiencePrompt(movie: Movie, strategy: PromptStrategy): {
  systemPrompt: string;
  userPrompt: string;
} {
  // Parse genres if available
  let genresText = 'Unknown';
  try {
    const genres = JSON.parse(movie.genres || '[]');
    if (genres.length > 0) {
      genresText = genres.map((g: any) => g.name).join(', ');
    }
  } catch {
    // Ignore parse errors
  }

  const baseAnalysis = `Determine the target audience for this movie:

Movie: "${movie.title}"
Overview: "${movie.overview}"
Genres: ${genresText}
Runtime: ${movie.runtime} minutes

Identify:
- Age rating (G, PG, PG-13, R, etc.)
- Primary demographics (families, teens, adults, seniors, etc.)
- Interest groups (action fans, drama lovers, sci-fi enthusiasts, etc.)

Respond in JSON format:
{
  "age_rating": "G" | "PG" | "PG-13" | "R" | "NC-17",
  "demographics": ["demographic1", "demographic2"],
  "interests": ["interest1", "interest2"]
}`;

  // No few-shot for this one, keep it simple
  return {
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: baseAnalysis,
  };
}

/**
 * Get prompt generator for specific attribute
 */
export function getPromptGenerator(attribute: EnrichmentAttribute) {
  switch (attribute) {
    case 'sentiment':
      return generateSentimentPrompt;
    case 'budget_tier':
      return generateBudgetTierPrompt;
    case 'revenue_tier':
      return generateRevenueTierPrompt;
    case 'production_effectiveness':
      return generateEffectivenessPrompt;
    case 'target_audience':
      return generateTargetAudiencePrompt;
    default:
      throw new Error(`Unknown attribute: ${attribute}`);
  }
}
