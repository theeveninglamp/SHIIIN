# SHIIIN

SHIIIN is a minimal, production-ready React application powered by the Gemini 3 API. It reveals how AI systems may silently infer traits, risks, and judgments from user-provided text, and provides safer rewrites with clear explanations.

## Features
- Single-page, dark-themed interface with a focused writing area
- Gemini 3 analysis with structured output:
  - Inferred Traits
  - Potential Risks
  - Silent AI Judgment
  - Safer Rewrite
  - Explanation
- Loading and error states
- No backend, database, or authentication
- No user data stored

## Tech Stack
- React.js (JavaScript)
- HTML5, CSS3
- Gemini 3 API (Google Generative Language API)
- REST API calls

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local environment file:
   ```bash
   cp .env.example .env
   ```
3. Add your Gemini API key to `.env`:
   ```
   REACT_APP_GEMINI_API_KEY=your_api_key_here
   ```

## Usage
Start the development server:
```bash
npm start
```
Open `http://localhost:3000` in your browser, paste text, and click **Analyze**.

## Privacy Note
SHIIIN does not store user data. All analysis is performed via direct API calls from the client.

## License
MIT
