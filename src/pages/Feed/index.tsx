import { useState } from 'react'
import { ThemeToggle } from '../../components/ThemeToggle'
import { WalletConnect } from '../../components/WalletConnect'
import { NFTCard } from '../../components/NFTCard'
import { SkeletonLoader } from '../../components/SkeletonLoader'
import { useTrendingNFTs } from '../../hooks/useTrendingNFTs'
import type { NFT, Theme } from '../../types'
import styles from './styles.module.css'

interface FeedProps {
  onNFTClick:  (nft: NFT) => void
  likedNFTs:   Set<string>
  onLike:      (id: string) => void
  theme:       Theme
  toggleTheme: () => void
}

export function Feed({ onNFTClick, likedNFTs, onLike, theme, toggleTheme }: FeedProps) {
  const [visibleCount, setVisibleCount] = useState(10)
  const { data: nfts, isLoading, isError, isPlaceholderData } = useTrendingNFTs(20)

  const nftList     = nfts ?? []
  const visibleNFTs = nftList.slice(0, visibleCount)
  const hasMore     = visibleCount < nftList.length
  const showLoader  = isLoading && nftList.length === 0

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <polygon points="12,2 22,22 2,22" fill="var(--color-accent-active)" opacity="0.9" />
            <polygon points="12,6 19,19 5,19" fill="var(--color-bg-primary-dark)" opacity="0.4" />
          </svg>
          <span className={styles.logoText}>AURA</span>
        </div>
        <div className={styles.actions}>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <WalletConnect />
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero} aria-label="Hero">
        <p className={styles.heroEyebrow}>
          {isPlaceholderData ? 'Loading live data…' : 'Trending on-chain · 24h'}
        </p>
        <h1 className={styles.heroTitle}>
          Where Art<br />Meets <span className={styles.heroAccent}>Web3</span>
        </h1>
        <p className={styles.heroSub}>
          {nfts?.length
            ? `${nfts.length} live listings · real prices · powered by Reservoir`
            : 'Fetching live listings from Ethereum…'}
        </p>
      </section>

      {/* Error banner */}
      {isError && (
        <div className={styles.errorBanner} role="alert">
          ⚠ Reservoir API rate-limited — showing cached data.{' '}
          <a href="https://reservoir.tools" target="_blank" rel="noreferrer" className={styles.errorLink}>
            Get an API key
          </a>{' '}
          and set <code>VITE_RESERVOIR_API_KEY</code>.
        </div>
      )}

      {/* Feed grid */}
      <main className={styles.grid} aria-label="NFT feed" aria-busy={showLoader}>
        {showLoader ? (
          <SkeletonLoader count={6} />
        ) : (
          visibleNFTs.map(nft => (
            <NFTCard
              key={nft.id}
              nft={nft}
              isLiked={likedNFTs.has(nft.id)}
              onLike={onLike}
              onClick={onNFTClick}
            />
          ))
        )}
      </main>

      {/* Load more */}
      {!showLoader && hasMore && (
        <div className={styles.loadMoreWrap}>
          <button
            className={styles.loadMoreBtn}
            onClick={() => setVisibleCount(c => c + 6)}
          >
            Load more
          </button>
        </div>
      )}

      <div className={styles.navSpacer} aria-hidden="true" />
    </div>
  )
}
