import { useState } from 'react'
import { Search, X, AlertCircle } from 'lucide-react'
import { ThemeToggle } from '../../components/ThemeToggle'
import { WalletConnect } from '../../components/WalletConnect'
import { NFTCard } from '../../components/NFTCard'
import { SkeletonLoader } from '../../components/SkeletonLoader'
import { useTrendingNFTs, useSearchNFTs } from '../../hooks/useTrendingNFTs'
import { MOCK_ARTISTS, CATEGORIES } from '../../mockData'
import { useDebounce } from '../../hooks/useDebounce'
import type { NFT, Theme } from '../../types'
import styles from './styles.module.css'

interface ExploreProps {
  onNFTClick:  (nft: NFT) => void
  likedNFTs:   Set<string>
  onLike:      (id: string) => void
  theme:       Theme
  toggleTheme: () => void
}

export function Explore({ onNFTClick, likedNFTs, onLike, theme, toggleTheme }: ExploreProps) {
  const [query, setQuery]               = useState('')
  const [activeCategory, setCategory]  = useState('All')

  const debouncedQuery = useDebounce(query, 300) // matches debounce-input-wait token

  const isSearching    = debouncedQuery.length >= 2
  const { data: trendingNFTs, isLoading: trendingLoading } = useTrendingNFTs(20)
  const { data: searchNFTs,   isLoading: searchLoading, isError: searchError } = useSearchNFTs(debouncedQuery)

  // Category filter applied to trending (client-side since Reservoir doesn't
  // support trait-based category filtering on the trending endpoint)
  const categoryFiltered = (trendingNFTs ?? []).filter(nft => {
    if (activeCategory === 'All') return true
    const tags = nft.tags.map(t => t.toLowerCase())
    const cat  = activeCategory.toLowerCase()
    return (
      tags.includes(cat) ||
      tags.some(t => t.includes(cat.replace(' ', ''))) ||
      (cat === 'digital art'  && tags.some(t => ['digital', 'art'].includes(t))) ||
      (cat === 'generative'   && tags.some(t => ['generative', 'procedural', 'fractal'].includes(t))) ||
      (cat === '3d'           && tags.some(t => ['3d', 'render', 'cgi'].includes(t))) ||
      (cat === 'pixel art'    && tags.some(t => ['pixel', 'pixelart', '8bit'].includes(t))) ||
      (cat === 'abstract'     && tags.some(t => ['abstract', 'concept'].includes(t))) ||
      (cat === 'photography'  && tags.some(t => ['photo', 'photography', 'irl'].includes(t)))
    )
  })

  const displayNFTs    = isSearching ? (searchNFTs ?? []) : categoryFiltered
  const displayLoading = isSearching ? searchLoading : trendingLoading

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.pageTitle}>Explore</h1>
          <div className={styles.actions}>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <WalletConnect />
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search NFTs, collections, traits…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="Search NFTs"
            autoComplete="off"
          />
          {query && (
            <button
              className={styles.clearBtn}
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category pills */}
        <div className={styles.categories} role="list" aria-label="Filter by category">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              role="listitem"
              className={`${styles.pill} ${activeCategory === cat ? styles.pillActive : ''}`}
              onClick={() => setCategory(cat)}
              aria-pressed={activeCategory === cat}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <main className={styles.main}>
        {/* Featured Artists — shown when browsing, not searching */}
        {!isSearching && activeCategory === 'All' && (
          <section className={styles.section} aria-label="Featured artists">
            <h2 className={styles.sectionTitle}>Featured Artists</h2>
            <div className={styles.artistsRow}>
              {MOCK_ARTISTS.map(artist => (
                <div key={artist.id} className={styles.artistCard}>
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className={styles.artistAvatar}
                    width={60}
                    height={60}
                    loading="lazy"
                  />
                  {artist.verified && (
                    <span className={styles.verifiedBadge} aria-label="Verified artist">✓</span>
                  )}
                  <p className={styles.artistName}>{artist.name}</p>
                  <p className={styles.artistHandle}>{artist.handle}</p>
                  <p className={styles.artistStat}>{artist.artworks} works</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Results */}
        <section aria-label={isSearching ? `Search results for "${debouncedQuery}"` : 'Artworks'}>
          <div className={styles.resultsMeta}>
            <h2 className={styles.sectionTitle}>
              {isSearching
                ? `"${debouncedQuery}" — ${displayNFTs.length} results`
                : activeCategory !== 'All'
                  ? `${activeCategory} — ${displayNFTs.length} results`
                  : 'Trending 24h'}
            </h2>
            {!isSearching && (
              <span className={styles.liveTag}>● LIVE</span>
            )}
          </div>

          {searchError && (
            <div className={styles.searchError}>
              <AlertCircle size={14} aria-hidden="true" />
              Reservoir search unavailable — check your <code>VITE_RESERVOIR_API_KEY</code>
            </div>
          )}

          <div className={styles.grid} aria-busy={displayLoading}>
            {displayLoading ? (
              <SkeletonLoader count={4} />
            ) : displayNFTs.length > 0 ? (
              displayNFTs.map(nft => (
                <NFTCard
                  key={nft.id}
                  nft={nft}
                  isLiked={likedNFTs.has(nft.id)}
                  onLike={onLike}
                  onClick={onNFTClick}
                />
              ))
            ) : (
              <div className={styles.empty}>
                <p className={styles.emptyIcon}>🔍</p>
                <p className={styles.emptyText}>No results</p>
                <p className={styles.emptySub}>Try a different search term or category</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <div className={styles.navSpacer} aria-hidden="true" />
    </div>
  )
}
