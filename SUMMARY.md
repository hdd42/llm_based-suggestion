# Data Analysis Summary

## Overview

This document summarizes analysis of the movie database and explains the decisions made for the AI enrichment project.

---

## Data Findings

### The Movie Database

The dataset contains **45,430 movies** with information such as:
- Movie titles and descriptions
- Production budgets and box office revenues
- Release dates and running times
- Genres and production companies
- User ratings from 671 moviegoers

### Data Quality: Strengths

**Strong points:**
- **97.9% of movies have descriptions** — Nearly all movies include a synopsis or overview text that describes the plot, which is suitable for AI analysis.
- **Good variety** — The dataset includes films from different eras, genres, and budget levels, ranging from independent productions to major blockbusters.
- **Real user ratings** — Over 100,000 authentic ratings from viewers, averaging 3.5 out of 5 stars.

### Data Quality: Challenges

**Missing financial information:**
- Only **20% of movies** have budget information
- Only **16% of movies** have revenue information
- Many independent and older films lack financial data

This gap is common: smaller studios and older productions often do not publicly release financial details. The selection process for enrichment accounted for this limitation.

---

## Key Insights from the Analysis

### 1. Budget patterns

Among movies with financial data:
- **Low budget:** Under $6 million (independent and smaller productions)
- **Medium budget:** $6–$40 million (mid-tier studio films)
- **High budget:** Over $40 million (major blockbusters)

These natural groupings provide a clearer view of the movie landscape.

### 2. Revenue performance

Box office earnings vary widely:
- Some movies earn less than their budget (financial disappointments)
- Others earn 10–20× their budget (major successes)
- The average successful movie earns about $88 million

### 3. Genre distribution

The most common movie genres are:
- **Drama** (most frequent — over 5,000 movies)
- **Comedy** (second most common)
- **Documentary** (third most common)
- Many films span multiple genres (Drama + Romance, Comedy + Drama, etc.)

### 4. Overview text quality

Movie descriptions average 150–200 characters — sufficient to convey plot and tone while remaining concise, which is suitable for AI analysis of themes, tone, and sentiment.

---

## Decisions Based on the Data

### Decision 1: Five attributes to add using AI

Five new attributes were selected for AI generation:

1. **Sentiment of Description** (positive/negative/neutral)
   - *Why:* Identifies whether a movie's description conveys optimism, darkness, or neutrality to inform recommendations
   - *Example:* A thriller might be labeled "dark/tense", while a family film could be "uplifting/positive"

2. **Budget Tier** (low/medium/high)
   - *Why:* Categorizing budgets helps convey scale without relying on exact dollar amounts
   - *Example:* "High budget blockbuster" vs "independent low-budget gem"

3. **Revenue Tier** (low/medium/high)
   - *Why:* Indicates commercial success level and distinguishes sleeper hits from mainstream successes
   - *Example:* A low-budget film with high revenue can be labeled a "breakout success"

4. **Production Effectiveness Score** (0–100)
   - *Why:* Combines budget, revenue, and ratings into a single measure of overall success
   - *Example:* A low-cost film with strong earnings and ratings would score highly

5. **Target Audience Profile**
   - *Why:* Facilitates matching films to appropriate viewers
   - *Example:* "Family-friendly, suitable for ages 8+, appeals to adventure seekers"

### Decision 2: Selecting 500 movies for the production system

**Selection criteria:**
- Complete descriptions (provide AI with sufficient context)
- Both budget and revenue data (enable financial analysis)
- A diverse range of genres, decades, and budget levels

**Why 500?**
- Large enough to support meaningful recommendations across preferences
- Covers diverse genres, time periods, and budget tiers
- Offers sufficient variety for natural language search queries
- Prioritizes films that appear in real user viewing histories for relevance

**Sampling strategy:**
Stratified sampling was used:
- Movies were grouped by genre and decade
- Proportional selections were made from each group
- This ensures variety across Action, Drama, Comedy, Sci‑Fi, etc., and includes classics from the 1920s through modern releases

**Sample includes notable films such as:**
- Metropolis (1927 classic)
- Blade Runner (sci‑fi masterpiece)
- The Simpsons Movie (animated blockbuster)
- Lost in Translation (indie success story)
- Edward Scissorhands (cult favorite)

### Decision 3: Creating separate working tables

**What was created:**
Rather than modifying the original database, separate specialized tables were created:

1. **Enrichment table** — 500 selected movies prepared for AI analysis
2. **Metrics table** — Tracks AI performance (latency, accuracy, costs, token usage) for web ui
3. **User profiles & viewing history** — Sample user data for personalized recommendations

**Why this approach?**
- **Safety:** Original data remains unchanged, enabling easy rollback
- **Organization:** Work is kept separate from source data
- **Transparency:** Comparison between original and AI-enriched data is straightforward
- **Performance tracking:** Each AI interaction is logged with detailed metrics

---

## Two-phase approach

### Phase 1: Evaluation and testing (Jupyter Notebook)

An evaluation notebook was used to test different approaches before building the production system.

**What was tested:**
- **Two AI models:** gpt-4o-mini (faster, cheaper) vs gpt-4o (more accurate, more expensive)
- **Two enrichment methods:**
  - Single-shot: one AI call generates all attributes at once
  - Multi-step: separate AI calls for each attribute

**Key findings from testing:**
- **Accuracy:** The multi-step method achieved ~96.7% accuracy with gpt-4o
- **Speed:** Both methods completed in ~1.2–1.5 seconds per movie
- **Cost:** The multi-step approach used significantly fewer tokens (more efficient)
- **Conclusion:** The multi-step approach offered a favorable trade-off between cost and accuracy

**Validation method:**
A 20-movie test set with reference labels was used to measure consistency and relative accuracy.

### Phase 2: Building the production system (Next.js web app)

Following validation, a full web application was developed with:

**Four recommendation strategies:**
1. **Chain-of-Thought** — step-by-step reasoning
2. **ReAct** — iterative think-act-observe loop
3. **RAG** — retrieval-augmented generation using viewing history
4. **Hybrid** — combines retrieval with reasoning

**Natural language queries:**
Examples include:
- "Find action movies with high production effectiveness"
- "Show underrated sci‑fi gems"
- "Compare Inception vs The Matrix"

**Model selection:**
Each query can be handled by either gpt-4o-mini (fast) or gpt-4o (accurate), depending on desired trade-offs.

**Performance tracking:**
Every AI interaction is logged with metrics such as response time, token usage, success/failure status, and estimated cost per call.

---

## Strengths of the approach

### 1. Data-driven decisions
All choices (the five attributes, sampling strategy, tier boundaries) were driven by data analysis rather than guesswork.

### 2. Quality over quantity
The focus was on a curated set of movies with complete information rather than attempting to enrich the entire dataset with sparse fields.

### 3. Measurable results
Performance metrics are tracked to quantify which AI approaches perform best.

### 4. Safe experimentation
Original data remains untouched, allowing iterative experimentation without affecting source records.

### 5. Non-technical usability
The five new attributes are designed to be intuitive and easily understood by non-technical users.

---

## Example: How it comes together

**Original data for "Lost in Translation":**
- Budget: $4 million
- Revenue: $119 million
- User rating: 4.2/5 stars
- Description: "A faded movie star and a neglected young woman form an unlikely bond..."

**After AI enrichment:**
- **Sentiment:** Melancholic but heartwarming
- **Budget tier:** Low (independent production)
- **Revenue tier:** High (breakout success)
- **Production effectiveness:** 95/100 (strong returns, positive ratings, low cost)
- **Target audience:** Adults 25+, fans of character-driven indie films

**Result:** Natural-language search for terms like "indie gems" or "character-driven dramas" surfaces this film even when the title is not specified.

---

## Success metrics

Success indicators for the project include:
1. ✅ AI-generated attributes are accurate and meaningful
2. ✅ The system can answer natural-language questions about movies
3. ✅ Recommendations align with user preferences
4. ✅ Processing is fast enough for practical use
5. ✅ The approach can scale to additional movies in the future

## The complete system

### Artifacts produced

**Evaluation notebook (evaluation.ipynb):**
- Data exploration and quality assessment
- AI method benchmarking (2 models × 2 methods)
- Accuracy testing with a 20-movie test set
- Query parsing validation
- Recommendation strategy comparison
- Performance visualizations

**Production web app:**
- 500 enriched movies with five AI-generated attributes
- Four recommendation strategies
- Natural-language movie search
- Rating prediction and comparison tools
- A metrics dashboard
- Model selection between gpt-4o-mini and gpt-4o

**Database structure:**
- Original movie dataset (45,430 movies, 100,004 ratings)
- Enrichment table (500 movies with AI attributes)
- User profiles and viewing history (sample users)
- Metrics tracking (all AI calls logged)

## Conclusion

The project produced a production-ready AI movie recommendation system based on systematic testing and data-driven decisions. The evaluation notebook guided method selection and validation before production implementation.

**Key achievements:**
- ✅ Curated movie selection (500 diverse films using stratified sampling)
- ✅ Validated AI enrichment approach (multi-step method demonstrated strong accuracy)
- ✅ Multiple recommendation strategies implemented
- ✅ Full-featured web application with natural-language search
- ✅ Comprehensive performance tracking for all AI calls
- ✅ Model flexibility to balance speed and accuracy

The enriched dataset supports intelligent movie discovery, personalized recommendations, and natural-language queries, all grounded in data analysis and validation.

*Last updated: 2025-11-03*
*Analysis performed on 45,430 movies with 100,004 user ratings*
*Production system: 500 enriched movies, sample user profiles, four recommendation strategies*
