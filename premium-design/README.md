# Pokedex 151 (React + TypeScript)

A premium-styled Pokedex web app built with React, TypeScript, and Vite.

## Features

- Fetches and displays the first 151 Pokemon from PokeAPI
- Real-time search filtering by Pokemon name
- Responsive card grid layout
  - 3 columns on desktop
  - 2 columns on tablet
  - 1 column on mobile
- Load More pagination for progressive browsing
- Surprise Me action to highlight a random Pokemon
- Accessible controls with focus-visible states and reduced-motion support

## Tech Stack

- React
- TypeScript
- Vite
- PokeAPI

## Getting Started

1. Install dependencies:

   pnpm install

2. Run development server:

   pnpm dev

3. Build for production:

   pnpm build

4. Preview production build:

   pnpm preview

## Data Flow

1. The app requests the first 151 Pokemon entries from the list endpoint.
2. It then fetches details for each Pokemon to get official artwork and type data.
3. Results are stored in local state and filtered in real time based on search input.
4. Pagination is client-side via a Load More button.
5. Surprise Me selects a random Pokemon from the loaded dataset.

## Project Structure

- src/App.tsx: App logic, API fetches, search, pagination, random pick
- src/App.css: Component-level styles and responsive layout
- src/index.css: Global theme, typography, and background styling

## API Reference

- https://pokeapi.co/api/v2/pokemon?limit=151
