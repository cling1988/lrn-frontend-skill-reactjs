import { useEffect, useMemo, useState } from 'react'
import './App.css'

type PokemonListResult = {
  name: string
  url: string
}

type PokemonApiResponse = {
  sprites: {
    other: {
      'official-artwork': {
        front_default: string | null
      }
    }
  }
  types: Array<{
    slot: number
    type: {
      name: string
    }
  }>
}

type Pokemon = {
  id: number
  name: string
  image: string
  types: string[]
}

const POKEDEX_TOTAL = 151
const PAGE_SIZE = 24

const formatId = (id: number) => `#${String(id).padStart(3, '0')}`

const formatName = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1)

function App() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([])
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [surprisePokemon, setSurprisePokemon] = useState<Pokemon | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchPokemon = async () => {
      try {
        setLoading(true)
        setError(null)

        const listResponse = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${POKEDEX_TOTAL}`,
          { signal: controller.signal },
        )

        if (!listResponse.ok) {
          throw new Error('Failed to load Pokemon list.')
        }

        const listData: { results: PokemonListResult[] } = await listResponse.json()

        const detailResponses = await Promise.all(
          listData.results.map(async (entry, index) => {
            const details = await fetch(entry.url, { signal: controller.signal })
            if (!details.ok) {
              throw new Error(`Failed to load details for ${entry.name}.`)
            }

            const detailsData: PokemonApiResponse = await details.json()
            const artwork =
              detailsData.sprites.other['official-artwork'].front_default ??
              `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${index + 1}.png`

            return {
              id: index + 1,
              name: entry.name,
              image: artwork,
              types: detailsData.types
                .sort((a, b) => a.slot - b.slot)
                .map((item) => item.type.name),
            }
          }),
        )

        setPokemon(detailResponses)
        setSurprisePokemon(
          detailResponses[Math.floor(Math.random() * detailResponses.length)] ?? null,
        )
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name === 'AbortError') {
          return
        }
        setError('Unable to fetch Pokedex data. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchPokemon()

    return () => controller.abort()
  }, [])

  const filteredPokemon = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    if (!normalized) {
      return pokemon
    }
    return pokemon.filter((item) => item.name.includes(normalized))
  }, [pokemon, search])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [search])

  const visiblePokemon = filteredPokemon.slice(0, visibleCount)
  const canLoadMore = visibleCount < filteredPokemon.length

  const handleSurprise = () => {
    if (!pokemon.length) {
      return
    }

    const random = pokemon[Math.floor(Math.random() * pokemon.length)]
    setSurprisePokemon(random)
  }

  return (
    <main className="pokedex-app">
      <div className="orb orb-left" aria-hidden="true" />
      <div className="orb orb-right" aria-hidden="true" />

      <header className="hero-panel">
        <p className="eyebrow">Kanto Archive</p>
        <h1>Pokedex 151</h1>
        <p className="hero-copy">
          Browse the first generation, search by name in real time, and discover a
          random Pokemon when you want a surprise.
        </p>

        <div className="toolbar">
          <label className="search-wrap" htmlFor="pokemon-search">
            <span className="search-label">Search</span>
            <input
              id="pokemon-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value.toLowerCase())}
              placeholder="Try pikachu"
            />
          </label>
          <button type="button" className="action-btn" onClick={handleSurprise}>
            Surprise Me
          </button>
        </div>

        {surprisePokemon && (
          <article className="surprise-card" aria-live="polite">
            <img src={surprisePokemon.image} alt={formatName(surprisePokemon.name)} />
            <div>
              <p className="surprise-id">{formatId(surprisePokemon.id)}</p>
              <h2>{formatName(surprisePokemon.name)}</h2>
              <p className="surprise-types">{surprisePokemon.types.join(' · ')}</p>
            </div>
          </article>
        )}
      </header>

      <section className="results-panel">
        <div className="results-head">
          <p>
            Showing {visiblePokemon.length} of {filteredPokemon.length} Pokemon
          </p>
          {search && (
            <button
              type="button"
              className="text-btn"
              onClick={() => setSearch('')}
            >
              Clear search
            </button>
          )}
        </div>

        {loading && <p className="status">Loading Pokedex...</p>}
        {error && !loading && <p className="status error">{error}</p>}

        {!loading && !error && (
          <>
            <div className="pokemon-grid" role="list" aria-label="Pokemon list">
              {visiblePokemon.map((entry) => (
                <article className="pokemon-card" key={entry.id} role="listitem">
                  <p className="pokemon-id">{formatId(entry.id)}</p>
                  <img src={entry.image} alt={formatName(entry.name)} loading="lazy" />
                  <h3>{formatName(entry.name)}</h3>
                  <p className="type-row">{entry.types.join(' · ')}</p>
                </article>
              ))}
            </div>

            {!visiblePokemon.length && <p className="status">No Pokemon found.</p>}

            {canLoadMore && (
              <button
                type="button"
                className="load-more"
                onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}
              >
                Load More
              </button>
            )}
          </>
        )}
      </section>
    </main>
  )
}

export default App
