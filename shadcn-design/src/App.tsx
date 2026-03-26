import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import {
  ArrowRightIcon,
  CircleAlertIcon,
  RulerIcon,
  SearchIcon,
  SparklesIcon,
  WeightIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import './App.css'

const POKEMON_LIMIT = 151
const INITIAL_VISIBLE_COUNT = 24
const LOAD_MORE_STEP = 24

type PokemonApiListResponse = {
  results: Array<{
    name: string
    url: string
  }>
}

type PokemonApiDetailResponse = {
  id: number
  name: string
  height: number
  weight: number
  sprites: {
    front_default: string | null
    other: {
      'official-artwork': {
        front_default: string | null
      }
    }
  }
  types: Array<{
    type: {
      name: string
    }
  }>
}

type Pokemon = {
  id: number
  name: string
  image: string
  sprite: string
  types: string[]
  height: number
  weight: number
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<T>
}

async function fetchPokemonDirectory(signal: AbortSignal): Promise<Pokemon[]> {
  const listResponse = await getJson<PokemonApiListResponse>(
    `https://pokeapi.co/api/v2/pokemon?limit=${POKEMON_LIMIT}`,
    signal,
  )

  const details = await Promise.all(
    listResponse.results.map(({ url }) =>
      getJson<PokemonApiDetailResponse>(url, signal),
    ),
  )

  return details
    .map((pokemon) => ({
      id: pokemon.id,
      name: pokemon.name,
      image:
        pokemon.sprites.other['official-artwork'].front_default ??
        pokemon.sprites.front_default ??
        '',
      sprite: pokemon.sprites.front_default ?? '',
      types: pokemon.types.map(({ type }) => type.name),
      height: pokemon.height,
      weight: pokemon.weight,
    }))
    .sort((firstPokemon, secondPokemon) => firstPokemon.id - secondPokemon.id)
}

function formatPokemonName(name: string) {
  return name
    .split('-')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ')
}

function formatPokemonId(id: number) {
  return `#${String(id).padStart(3, '0')}`
}

function formatHeight(height: number) {
  return `${(height / 10).toFixed(1)} m`
}

function formatWeight(weight: number) {
  return `${(weight / 10).toFixed(1)} kg`
}

function pickRandomPokemon(pokemon: Pokemon[]) {
  return pokemon[Math.floor(Math.random() * pokemon.length)]
}

function App() {
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([])
  const [featuredPokemon, setFeaturedPokemon] = useState<Pokemon | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT)
  const [requestVersion, setRequestVersion] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const deferredSearchTerm = useDeferredValue(searchTerm)

  useEffect(() => {
    const controller = new AbortController()

    setIsLoading(true)
    setErrorMessage(null)

    fetchPokemonDirectory(controller.signal)
      .then((pokemon) => {
        if (controller.signal.aborted) {
          return
        }

        setAllPokemon(pokemon)
        setFeaturedPokemon(pickRandomPokemon(pokemon))
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Unable to load the Pokedex right now.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [requestVersion])

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT)
  }, [searchTerm])

  const filteredPokemon = useMemo(() => {
    const normalizedSearch = deferredSearchTerm.trim().toLowerCase()

    if (!normalizedSearch) {
      return allPokemon
    }

    return allPokemon.filter((pokemon) =>
      pokemon.name.toLowerCase().includes(normalizedSearch),
    )
  }, [allPokemon, deferredSearchTerm])

  const visiblePokemon = filteredPokemon.slice(0, visibleCount)
  const canLoadMore = visibleCount < filteredPokemon.length
  const matchingCountLabel = filteredPokemon.length === 1 ? 'match' : 'matches'
  const featuredPool = filteredPokemon.length > 0 ? filteredPokemon : allPokemon

  function handleSurpriseMe() {
    if (featuredPool.length === 0) {
      return
    }

    setFeaturedPokemon(pickRandomPokemon(featuredPool))
  }

  function handleRetry() {
    setRequestVersion((currentVersion) => currentVersion + 1)
  }

  function handleFeaturedFocus() {
    if (!featuredPokemon) {
      return
    }

    setSearchTerm(featuredPokemon.name)
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="hero-surface relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/85 p-6 shadow-[0_24px_80px_-42px_rgba(15,23,42,0.45)] backdrop-blur xl:p-8">
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)] xl:items-start">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Original 151</Badge>
              <Badge variant="outline">Real-time search</Badge>
              <Badge variant="outline">Powered by PokeAPI</Badge>
            </div>

            <div className="flex max-w-3xl flex-col gap-4">
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Kanto Pokedex with a faster way to browse every classic Pokemon.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Explore the first 151 Pokemon, filter instantly by name, page through the roster,
                and pull a random spotlight whenever you want something unexpected.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Card className="border-border/70 bg-background/70 shadow-none">
                <CardHeader>
                  <CardDescription>Entries</CardDescription>
                  <CardTitle>{POKEMON_LIMIT}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-border/70 bg-background/70 shadow-none">
                <CardHeader>
                  <CardDescription>Visible now</CardDescription>
                  <CardTitle>{Math.min(visibleCount, filteredPokemon.length)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-border/70 bg-background/70 shadow-none">
                <CardHeader>
                  <CardDescription>Search results</CardDescription>
                  <CardTitle>{filteredPokemon.length}</CardTitle>
                </CardHeader>
              </Card>
            </div>
          </div>

          <Card className="border-border/70 bg-background/80 shadow-none">
            <CardHeader>
              <CardDescription>Search the dex</CardDescription>
              <CardTitle>Find your Pokemon in real time</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="pokemon-search">Pokemon name</FieldLabel>
                  <Input
                    id="pokemon-search"
                    autoComplete="off"
                    placeholder="Try pikachu, mew, or charizard"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                  <FieldDescription>
                    {filteredPokemon.length} {matchingCountLabel} across the first {POKEMON_LIMIT} Pokemon.
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button
                variant="secondary"
                onClick={() => setSearchTerm('')}
                disabled={!searchTerm}
              >
                Clear search
              </Button>
              <Button onClick={handleSurpriseMe} disabled={featuredPool.length === 0}>
                <SparklesIcon data-icon="inline-start" />
                Surprise me
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">Pokedex Grid</h2>
              <p className="text-sm text-muted-foreground">
                Showing {Math.min(visibleCount, filteredPokemon.length)} of {filteredPokemon.length}{' '}
                filtered Pokemon.
              </p>
            </div>
            <Button variant="outline" onClick={handleSurpriseMe} disabled={featuredPool.length === 0}>
              <SparklesIcon data-icon="inline-start" />
              Shuffle pick
            </Button>
          </div>

          <Separator />

          {isLoading ? (
            <PokemonSkeletonGrid />
          ) : null}

          {!isLoading && errorMessage ? (
            <Empty className="border border-dashed border-border bg-card/80 py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CircleAlertIcon />
                </EmptyMedia>
                <EmptyTitle>Unable to load the Pokedex</EmptyTitle>
                <EmptyDescription>
                  {errorMessage}. Check the API connection and try again.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button onClick={handleRetry}>Try again</Button>
              </EmptyContent>
            </Empty>
          ) : null}

          {!isLoading && !errorMessage && filteredPokemon.length === 0 ? (
            <Empty className="border border-dashed border-border bg-card/80 py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchIcon />
                </EmptyMedia>
                <EmptyTitle>No Pokemon match that search</EmptyTitle>
                <EmptyDescription>
                  Reset the filter or try part of a name instead of the full spelling.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" onClick={() => setSearchTerm('')}>
                  Clear search
                </Button>
              </EmptyContent>
            </Empty>
          ) : null}

          {!isLoading && !errorMessage && filteredPokemon.length > 0 ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visiblePokemon.map((pokemon) => (
                  <PokemonCard key={pokemon.id} pokemon={pokemon} />
                ))}
              </div>

              {canLoadMore ? (
                <div className="flex justify-center pt-2">
                  <Button size="lg" onClick={() => setVisibleCount((count) => count + LOAD_MORE_STEP)}>
                    Load more
                    <ArrowRightIcon data-icon="inline-end" />
                  </Button>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        <Card className="border-border/70 bg-card/90 shadow-none xl:sticky xl:top-6">
          <CardHeader>
            <CardDescription>Random spotlight</CardDescription>
            <CardTitle>
              {featuredPokemon ? formatPokemonName(featuredPokemon.name) : 'Loading pick'}
            </CardTitle>
            {featuredPokemon ? <CardDescription>{formatPokemonId(featuredPokemon.id)}</CardDescription> : null}
            {featuredPokemon ? (
              <CardAction>
                <Button variant="outline" size="sm" onClick={handleFeaturedFocus}>
                  Filter to this
                </Button>
              </CardAction>
            ) : null}
          </CardHeader>

          {featuredPokemon ? (
            <>
              <CardContent className="flex flex-col gap-5">
                <div className="featured-panel relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-muted/40 px-4 py-5">
                  <div className="featured-glow absolute inset-0" />
                  <img
                    src={featuredPokemon.image || featuredPokemon.sprite}
                    alt={formatPokemonName(featuredPokemon.name)}
                    className="featured-art relative mx-auto h-52 w-full max-w-[220px] object-contain"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {featuredPokemon.types.map((type) => (
                    <Badge key={type} variant="secondary">
                      {formatPokemonName(type)}
                    </Badge>
                  ))}
                </div>
              </CardContent>

              <CardFooter className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 rounded-2xl border border-border/70 bg-background/80 px-3 py-3">
                  <span className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Height</span>
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <RulerIcon />
                    {formatHeight(featuredPokemon.height)}
                  </span>
                </div>
                <div className="flex flex-col gap-1 rounded-2xl border border-border/70 bg-background/80 px-3 py-3">
                  <span className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Weight</span>
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <WeightIcon />
                    {formatWeight(featuredPokemon.weight)}
                  </span>
                </div>
              </CardFooter>
            </>
          ) : (
            <CardContent className="flex flex-col gap-4">
              <Skeleton className="h-60 rounded-[1.75rem]" />
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-36 rounded-full" />
            </CardContent>
          )}
        </Card>
      </section>
    </main>
  )
}

function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  return (
    <Card className="pokemon-card overflow-hidden border-border/70 bg-card/90 shadow-none">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <CardTitle>{formatPokemonName(pokemon.name)}</CardTitle>
            <CardDescription>{pokemon.types.map(formatPokemonName).join(' / ')}</CardDescription>
          </div>
          <Badge variant="outline">{formatPokemonId(pokemon.id)}</Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-border/60 bg-muted/40 px-4 py-5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.9),transparent_60%)]" />
          <img
            src={pokemon.image || pokemon.sprite}
            alt={formatPokemonName(pokemon.name)}
            className="relative mx-auto h-36 w-full max-w-[160px] object-contain"
            loading="lazy"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {pokemon.types.map((type) => (
            <Badge key={type} variant="secondary">
              {formatPokemonName(type)}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-2xl border border-border/70 bg-background/80 px-3 py-3">
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Height</span>
          <span className="text-sm font-medium text-foreground">{formatHeight(pokemon.height)}</span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-border/70 bg-background/80 px-3 py-3">
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Weight</span>
          <span className="text-sm font-medium text-foreground">{formatWeight(pokemon.weight)}</span>
        </div>
      </CardFooter>
    </Card>
  )
}

function PokemonSkeletonGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className="overflow-hidden border-border/70 bg-card/90 shadow-none">
          <CardHeader className="flex flex-col gap-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-44 rounded-[1.5rem]" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </CardContent>
          <CardFooter className="grid grid-cols-2 gap-3">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}

export default App
