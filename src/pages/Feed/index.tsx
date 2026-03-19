import { useState, useEffect } from 'react';
import { ThemeToggle } from '../../components/ThemeToggle';
import { WalletConnect } from '../../components/WalletConnect';
import { NFTCard } from '../../components/NFTCard';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { MOCK_NFTS } from '../../mockData';
import type { NFT, Theme, WalletState } from '../../types';
import styles from './styles.module.css';

interface FeedProps {
  onNFTClick: (nft: NFT) => void;
  likedNFTs: Set<string>;
  onLike: (id: string) => void;
  theme: Theme;
  toggleTheme: () => void;
  wallet: WalletState;
}

export function Feed({ onNFTClick, likedNFTs, onLike, theme, toggleTheme, wallet }: FeedProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(8);

  // Simulate initial load
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 1400);
    return () => clearTimeout(t);
  }, []);

  const visibleNFTs = MOCK_NFTS.slice(0, visibleCount);
  const hasMore = visibleCount < MOCK_NFTS.length;

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          {/* AURA prism mark */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <polygon points="12,2 22,22 2,22" fill="var(--color-accent-active)" opacity="0.9" />
            <polygon points="12,6 19,19 5,19" fill="var(--color-bg-primary-dark)" opacity="0.4" />
          </svg>
          <span className={styles.logoText}>AURA</span>
        </div>
        <div className={styles.actions}>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <WalletConnect wallet={wallet} />
        </div>
      </header>

      {/* Hero tagline */}
      <section className={styles.hero} aria-label="Hero">
        <p className={styles.heroEyebrow}>Trending Now</p>
        <h1 className={styles.heroTitle}>
          Where Art<br />Meets <span className={styles.heroAccent}>Web3</span>
        </h1>
        <p className={styles.heroSub}>
          {MOCK_NFTS.length} artworks · {new Set(MOCK_NFTS.map(n => n.artist)).size} creators · live on-chain
        </p>
      </section>

      {/* Feed grid */}
      <main className={styles.grid} aria-label="NFT feed" aria-busy={isLoading}>
        {isLoading ? (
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
      {!isLoading && hasMore && (
        <div className={styles.loadMoreWrap}>
          <button
            className={styles.loadMoreBtn}
            onClick={() => setVisibleCount(c => c + 4)}
          >
            Load more
          </button>
        </div>
      )}

      {/* Bottom padding for floating nav */}
      <div className={styles.navSpacer} aria-hidden="true" />
    </div>
  );
}
