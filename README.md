# B2B SaaS Frontend Task

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Notes and Trade-offs

- The API is mocked with in-memory data and simulated latency/errors to exercise loading and error states.
- Validation is implemented both client-side and in the mock API to mirror typical backend responses.
- Styling is minimal and functional to prioritize correctness over visuals.
- State management stays local to each page to keep the app straightforward for the scope.

## What I Would Improve With More Time

- Add tests for form validation and mocked API error flows.
- Add a small shared UI layer for alerts and form fields.
- Support persistence of the mock data via local storage.
- Add pagination or virtualized rendering if the list grows.
