# Kanto Pokedex

A React and TypeScript Pokedex built with Vite, Tailwind CSS v4, and shadcn/ui.
It fetches the first 151 Pokemon from PokeAPI and presents them in a responsive browsing interface with search, pagination, and a random spotlight panel.

## Features

- Fetches the first 151 Pokemon from PokeAPI
- Responsive card grid with up to 3 columns on larger screens
- Real-time search by Pokemon name
- Load More pagination for incremental browsing
- Surprise Me button for a random Pokemon highlight
- Loading, empty, and error states built with shadcn/ui components

## Tech Stack

- React 19
- TypeScript
- Vite 8
- Tailwind CSS v4
- shadcn/ui with the Radix Nova style preset
- Lucide React icons

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10+

### Install dependencies

```bash
pnpm install
```

### Start the development server

```bash
pnpm dev
```

Open the local URL shown by Vite in your browser.

## Available Scripts

```bash
pnpm dev
pnpm build
pnpm preview
pnpm lint
```

## Data Source

This app uses the public PokeAPI:

- https://pokeapi.co/

The app loads the Pokemon list endpoint for the first 151 entries and then requests each Pokemon detail record to render artwork, type, height, and weight.

## Project Structure

```text
src/
  App.tsx                Main Pokedex screen and data flow
  App.css                Small animation and interaction styles
  index.css              Tailwind and theme tokens
  components/ui/         shadcn/ui components
  lib/utils.ts           Shared utility helpers
```

## Notes

- The app uses `useDeferredValue` to keep search interactions responsive while filtering.
- The featured Pokemon panel pulls from the filtered set when search is active, otherwise from the full list.
- Production builds have been validated with `pnpm build`.
