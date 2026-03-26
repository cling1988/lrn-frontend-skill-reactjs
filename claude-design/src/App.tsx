import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Pokemon = {
  id: number
  name: string
  image: string
}

const INITIAL_LIMIT = 24

function App() {
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([])
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(INITIAL_LIMIT)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [surprisePokemon, setSurprisePokemon] = useState<Pokemon | null>(null)

  useEffect(() => {
    const fetchPokemon = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const response = await fetch(
          'https://pokeapi.co/api/v2/pokemon?limit=151&offset=0',
        )

        if (!response.ok) {
          throw new Error('Unable to fetch Pokemon from PokeAPI.')
        }

        const data = (await response.json()) as {
          results: Array<{ name: string; url: string }>
        }

        const pokemonList = data.results.map((pokemon) => {
          const parts = pokemon.url.split('/').filter(Boolean)
          const id = Number(parts[parts.length - 1])

          return {
            id,
            name: pokemon.name,
            image:
              'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' +
              id +
              '.png',
          }
        })

        setAllPokemon(pokemonList)
      } catch (fetchError) {
        const message =
          fetchError instanceof Error
            ? fetchError.message
            : 'Something went wrong while loading Pokemon.'
        setError(message)
      } finally {
        setIsLoading(false)
      }
    }

    void fetchPokemon()
  }, [])

  const filteredPokemon = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) {
      return allPokemon
    }

    return allPokemon.filter((pokemon) => pokemon.name.includes(query))
  }, [allPokemon, search])

  const visiblePokemon = filteredPokemon.slice(0, visibleCount)
  const hasMore = visibleCount < filteredPokemon.length

  const handleLoadMore = () => {
    setVisibleCount((count) => count + INITIAL_LIMIT)
  }

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value)
    setVisibleCount(INITIAL_LIMIT)
  }

  const handleSurprise = () => {
    if (allPokemon.length === 0) {
      return
    }

    const randomIndex = Math.floor(Math.random() * allPokemon.length)
    setSurprisePokemon(allPokemon[randomIndex])
  }

  return (
    <main className="pokedex-shell">
      <header className="hero-panel">
        <p className="eyebrow">Kanto Collection</p>
        <h1>Pokedex 151</h1>
        <p className="subtitle">Search and explore the first generation Pokemon.</p>

        <div className="controls">
          <label className="search-wrap" htmlFor="pokemon-search">
            <span className="sr-only">Search Pokemon by name</span>
            <input
              id="pokemon-search"
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by name..."
            />
          </label>

          <button className="surprise-button" onClick={handleSurprise}>
            Surprise Me
          </button>
        </div>

        {surprisePokemon && (
          <article className="surprise-card" aria-live="polite">
            <img
              src={surprisePokemon.image}
              alt={surprisePokemon.name}
              width={96}
              height={96}
              loading="lazy"
            />
            <div>
              <p>Random pick:</p>
              <h2>
                #{String(surprisePokemon.id).padStart(3, '0')} {surprisePokemon.name}
              </h2>
            </div>
          </article>
        )}
      </header>

      {isLoading && <p className="status">Loading Pokemon...</p>}
      {error && <p className="status error">{error}</p>}

      {!isLoading && !error && (
        <>
          <section className="stats-row" aria-live="polite">
            <p>
              Showing <strong>{visiblePokemon.length}</strong> of{' '}
              <strong>{filteredPokemon.length}</strong>
            </p>
          </section>

          <section className="pokemon-grid" aria-label="Pokemon list">
            {visiblePokemon.map((pokemon) => (
              <article className="pokemon-card" key={pokemon.id}>
                <span className="pokemon-id">#{String(pokemon.id).padStart(3, '0')}</span>
                <img
                  src={pokemon.image}
                  alt={pokemon.name}
                  width={140}
                  height={140}
                  loading="lazy"
                />
                <h3>{pokemon.name}</h3>
              </article>
            ))}
          </section>

          {filteredPokemon.length === 0 && (
            <p className="status">No Pokemon matched that search.</p>
          )}

          {hasMore && (
            <div className="load-more-wrap">
              <button className="load-more" onClick={handleLoadMore}>
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}

export default App
