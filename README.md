# CineLog

A React + TypeScript + Vite movie discovery app with watchlist persistence.

## Features

- Search movies using TMDB
- Movie detail view with back navigation
- Persistent watchlist stored in `localStorage`
- Client-side watchlist filter by watched / unwatched
- Client-side sort by rating or year
- Reusable `MovieCard` component across search and watchlist pages
- Loading spinner and error state handling for all fetches
- `.env` for private TMDB API key, ignored by Git

## Local setup

1. Install dependencies

```bash
npm install
```

2. Create `.env` at the project root with your TMDB API key

```env
VITE_TMDB_API_KEY=your_tmdb_api_key_here
```

3. Start the dev server

```bash
npm run dev
```

4. Open your browser at the local URL shown by Vite.

### Use It in React

Access the TMDB API key in your React components:

```javascript
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
```

This is used in the `src/utils/tmdb.ts` file to fetch movie data from the TMDB API.

Example direct request (replace `YOUR_API_KEY` with your key):

```
https://api.themoviedb.org/3/search/movie?api_key=YOUR_API_KEY&query=avengers
```

Or programmatically in React/JS:

```javascript
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const url = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=avengers`;
const res = await fetch(url);
const data = await res.json();


## Available scripts

- `npm run dev` — start the development server
- `npm run build` — build for production
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint checks

## Notes

- The TMDB API key is loaded from `import.meta.env.VITE_TMDB_API_KEY`
- `.env` is ignored by Git via `.gitignore`
- All app types are explicit and no `any` types are used

