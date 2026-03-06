# Topic Discovery Agent Backend

This is a production-ready Node.js, Express, and TypeScript backend application designed to retrieve and parse trending topics for a given category using the SerpApi Google Trends endpoint.

## Features

- **Clean Architecture**: Follows the `Controller -> Service -> Utility` layered approach.
- **TypeScript**: Written entirely in TypeScript for robust type safety.
- **Environment Validation**: Uses `zod` to strictly validate necessary environment variables on startup.
- **Pino Logging**: Structured JSON logging in production, and pretty-formatted logs in development.
- **Trend Parsing**: Intelligently merges "related topics" and "related queries", prioritising "rising" queries, keeping highest scores, preventing duplicates, and sorting them.
- **API Caching**: Uses `node-cache` to cache trend responses for 10 minutes, saving on external SerpApi calls.
- **Rate-Limiting**: Protects endpoints from abuse using `express-rate-limit` (20 requests per minute by default).
- **Centralized Error Handling**: Standardized `{ success, message, data }` JSON response shape for all successful and failed requests.

---

## Prerequisites

- **Node.js**: v18 or newer
- **pnpm**: v9 or newer (install via `npm i -g pnpm`)
- **SerpApi Key**: You must obtain a free or paid API key from [SerpApi](https://serpapi.com/).

---

## 🛠 Setup & Installation

1. **Install Dependencies**
   ```bash
   pnpm install
   ```

2. **Configure Environment Variables**
   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and replace `your_serp_api_key_here` with your actual SerpApi key:
   ```env
   PORT=3000
   NODE_ENV=development
   SERPAPI_KEY=YOUR_REAL_API_KEY
   ```

---

## 🚀 Running the Application

### Development Mode

Run the server with hot-reloading using `tsx`:
```bash
pnpm dev
```
You should see: `🚀 Server running on http://localhost:3000 in development mode`

### Production Mode

Build the TypeScript files into JavaScript, then start the compiled app:
```bash
pnpm build
pnpm start
```

---

## 📖 API Usage

### `GET /api/trends?category=<keyword>`

Retrieves the top 10 trending topics for the specified category.

**Query Parameters:**
| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `category` | `string` | **Yes** | The keyword/category to find trends for. (e.g. `artificial-intelligence`) |

**Example Request (cURL):**
```bash
curl "http://localhost:3000/api/trends?category=ai-agents"
```

**Example Successful Response (200 OK):**
```json
{
  "success": true,
  "message": "Trends retrieved successfully",
  "data": {
    "category": "ai-agents",
    "trendingTopics": [
      {
        "title": "open source ai agents",
        "type": "rising",
        "score": 1200
      },
      {
        "title": "ai agents for coding",
        "type": "top",
        "score": 850
      }
    ],
    "source": "google_trends"
  }
}
```

**Example Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Category is required",
  "data": null
}
```

---

## 📁 Project Structure

```text
src/
├── config/
│   └── env.ts               # Zod-based Environment Variable validation
├── controllers/
│   └── trendController.ts   # Express request/response logic 
├── middlewares/
│   └── errorHandler.ts      # Global centralized error handler
├── routes/
│   └── trendRoutes.ts       # Express Router and rate limiting
├── services/
│   └── serpService.ts       # External SerpApi fetching and node-cache logic
├── utils/
│   ├── logger.ts            # Pino logger configuration
│   └── trendParser.ts       # Trend deduplication and ranking logic
├── app.ts                   # Express App instantiation and middleware
└── server.ts                # Application Entry point
```
