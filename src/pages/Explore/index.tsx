import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { ThemeToggle } from '../../components/ThemeToggle';
import { WalletConnect } from '../../components/WalletConnect';
import { NFTCard } from '../../components/NFTCard';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { MOCK_NFTS, MOCK_ARTISTS, CATEGORIES } from '../../mockData';
import { useDebounce } from '../../hooks/useDebounce';
import type { NFT, Theme, WalletState } from '../../types';
import styles from './styles.module.css';

interface ExploreProps {
  onNFTClick: (nft: NFT) => void;
  likedNFTs: Set<string>;
  onLike: (id: string) => void;
  theme: Theme;
  toggleTheme: () => void;
  wallet: WalletState;
}

export function Explore({ onNFTClick, likedNFTs, onLike, theme, toggleTheme, wallet }: ExploreProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const filtered = MOCK_NFTS.filter(nft => {
    const matchesQuery =
      !debouncedQuery ||
      nft.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      nft.artist.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
      nft.tags.some(t => t.toLowerCase().includes(debouncedQuery.toLowerCase()));

    const matchesCategory =
      activeCategory === 'All' ||
      nft.tags.some(t =>
        t.toLowerCase() === activeCategory.toLowerCase().replace(' ', '-')
      ) ||
      (activeCategory === 'Digital Art' && nft.tags.includes('digital')) ||
      (activeCategory === 'Generative' && (nft.tags.includes('generative') || nft.tags.includes('procedural'))) ||
      (activeCategory === '3D' && nft.tags.includes('3d')) ||
      (activeCategory === 'Pixel Art' && nft.tags.includes('pixel')) ||
      (activeCategory === 'Abstract' && nft.tags.includes('abstract')) ||
      (activeCategory === 'Photography' && nft.tags.includes('photography'));

    return matchesQuery && matchesCategory;
  });

  const isSearching = !!debouncedQuery;

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.pageTitle}>Explore</h1>
          <div className={styles.actions}>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <WalletConnect wallet={wallet} />
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search art, artists, tags…"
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
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <main className={styles.main}>
        {/* Featured Artists (only when not searching) */}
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
        <section aria-label={isSearching ? `Search results for "${debouncedQuery}"` : 'All artworks'}>
          {isSearching || activeCategory !== 'All' ? (
            <h2 className={styles.sectionTitle}>
              {isSearching
                ? `Results for "${debouncedQuery}" (${filtered.length})`
                : `${activeCategory} (${filtered.length})`
              }
            </h2>
          ) : (
            <h2 className={styles.sectionTitle}>Trending Now</h2>
          )}

          <div className={styles.grid} aria-busy={isLoading}>
            {isLoading ? (
              <SkeletonLoader count={4} />
            ) : filtered.length > 0 ? (
              filtered.map(nft => (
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
                <p className={styles.emptyText}>No results found</p>
                <p className={styles.emptySub}>Try a different search or category</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <div className={styles.navSpacer} aria-hidden="true" />
    </div>
  );
}
