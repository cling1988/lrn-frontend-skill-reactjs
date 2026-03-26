# Pokedex 151 (React + TypeScript)

A simple Pokedex app built with React, TypeScript, and Vite.

It fetches the first 151 Pokemon from PokeAPI, shows them in a responsive grid, supports real-time search, includes pagination with a Load More button, and has a Surprise Me action to pick a random Pokemon.

## Features

- Fetches first 151 Pokemon from PokeAPI
- Responsive card grid (3 columns on desktop)
- Live search filtering by Pokemon name
- Incremental pagination with Load More
- Surprise Me random Pokemon picker
- Loading and error states

## Tech Stack

- React
- TypeScript
- Vite
- CSS

## API

- Base API: https://pokeapi.co/
- Pokemon list endpoint used:
  - `https://pokeapi.co/api/v2/pokemon?limit=151&offset=0`

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Run development server

```bash
pnpm dev
```

### 3. Build for production

```bash
pnpm build
```

### 4. Preview production build

```bash
pnpm preview
```

## Project Structure

```txt
src/
  App.tsx      # Pokedex logic and UI
  App.css      # Component styles
  index.css    # Global styles and theme
```

## Notes

- Pokemon names are rendered in lowercase by API default and visually displayed in a readable, capitalized style.
- Official artwork is loaded from PokeAPI sprite assets using each Pokemon id.
