# Movie AI System

LLM-powered movie enrichment and recommendation system built with Next.js, TypeScript, and SQLite.

## Tech Stack

- **Framework:** Next.js 16 with App Router
- **Language:** TypeScript
- **Database:** SQLite (better-sqlite3)
- **Styling:** Tailwind CSS
- **LLM:** OpenAI API (with support for OpenAI-compatible endpoints)

## Project Structure

```
movie-ai-system/
├── app/
│   ├── api/
│   │   └── test-db/          # Database connection test endpoint
│   ├── page.tsx               # Home page
│   └── layout.tsx             # Root layout
├── lib/
│   ├── db.ts                  # Database connection utilities
│   └── types.ts               # TypeScript type definitions
├── .env.local                 # Environment variables (DO NOT COMMIT)
└── README.md
```

## Environment Variables

Create a `.env.local` file with the following variables:

```env
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Alternative Model Configuration (Optional)
ALTERNATIVE_MODEL_API_KEY=
ALTERNATIVE_MODEL_BASE_URL=

# Default Settings
DEFAULT_MODEL=gpt-4o-mini
DEFAULT_STRATEGY=zero-shot
DEFAULT_BATCH_SIZE=5
```

## Database

The application connects to the SQLite database located at `../db/movies.db` (parent directory).

### Tables Used

- **movies** - Original 45,430 movies
- **movies_enrichment** - 100 selected movies for LLM enrichment
- **llm_metrics** - Performance tracking for LLM calls
- **movies_benchmark** - Reserved for testing (empty)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- SQLite database already set up (in parent directory)

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Test Database Connection

Visit [http://localhost:3000/api/test-db](http://localhost:3000/api/test-db) to verify database connectivity.

Expected response:
```json
{
  "success": true,
  "message": "Database connection successful",
  "counts": {
    "movies": 45430,
    "movies_enrichment": 100,
    "llm_metrics": 0
  },
  "sampleMovie": {...}
}
```

## Development Commands

```bash
# Start development server (with Turbopack)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## API Routes

### Current Endpoints

- `GET /api/test-db` - Test database connection and view stats

### Planned Endpoints

- `POST /api/data-prep` - Run LLM enrichment on movies
- `GET /api/movies` - Query enriched movies
- `GET /api/metrics` - View LLM performance metrics
- `POST /api/query` - Natural language movie queries

## Features (Planned)

### Phase 1: Data Enrichment
- LLM-powered attribute generation (sentiment, tiers, effectiveness, audience)
- Support for multiple models (gpt-4o-mini, Qwen, etc.)
- Multiple prompting strategies (zero-shot, few-shot)
- Comprehensive metrics tracking (latency, TTFT, token usage)

### Phase 2: Movie System
- Natural language movie search
- Personalized recommendations
- Comparative analysis
- Rating predictions

## Development Notes

### Database Column Names

**Important:** Database columns use **camelCase** (not snake_case):
- `movieId` (not `movieid`)
- `releaseDate` (not `releasedate`)
- `productionCompanies` (not `production_companies`)

### Genres Format

Genres are stored as JSON arrays (not pipe-separated strings):
```javascript
// Actual format
'[{"id": 28, "name": "Action"}, {"id": 18, "name": "Drama"}]'

// NOT this
'Action|Drama'
```

### Type Safety

All database models are defined in `lib/types.ts`. Use these types for type-safe database operations.

## Performance Metrics

The system tracks the following metrics for each LLM call:
- Model and prompting strategy used
- Time to first token (TTFT)
- Total latency
- Token usage (prompt, completion, total)
- Success/failure status
- Estimated cost

## Security

⚠️ **Never commit `.env.local`** - It contains your API keys.

The `.env.local` file is already in `.gitignore`.

## License

This is a coding challenge project for educational purposes.

---

**Status:** ✅ Basic scaffolding complete, ready for LLM enrichment implementation.
