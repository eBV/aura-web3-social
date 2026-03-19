import { useState, useCallback } from 'react';
import { FloatingNav } from './components/FloatingNav';
import { TransactionStatus } from './components/TransactionStatus';
import { BottomDrawer } from './components/BottomDrawer';
import { Feed } from './pages/Feed';
import { Explore } from './pages/Explore';
import { Profile } from './pages/Profile';
import { useTheme } from './hooks/useTheme';
import { useWallet } from './hooks/useWallet';
import type { Page, NFT, Transaction } from './types';
import styles from './App.module.css';

// NFT Detail content shown in the bottom drawer
function NFTDetail({
  nft,
  isLiked,
  onLike,
  onBuy,
}: {
  nft: NFT;
  isLiked: boolean;
  onLike: (id: string) => void;
  onBuy: (nft: NFT) => void;
}) {
  return (
    <div className={styles.nftDetail}>
      <img
        src={nft.image}
        alt={nft.title}
        className={styles.detailImg}
        loading="lazy"
      />

      <div className={styles.detailMeta}>
        <div className={styles.detailArtist}>
          <img src={nft.artistAvatar} alt="" className={styles.detailAvatar} aria-hidden="true" />
          <div>
            <p className={styles.detailArtistName}>{nft.artist}</p>
            <p className={styles.detailCollection}>{nft.collection}</p>
          </div>
        </div>

        <h3 className={styles.detailTitle}>{nft.title}</h3>
        <p className={styles.detailDesc}>{nft.description}</p>

        <div className={styles.detailTags}>
          {nft.tags.map(tag => (
            <span key={tag} className={styles.tag}>#{tag}</span>
          ))}
        </div>

        <div className={styles.detailFooter}>
          <div>
            <p className={styles.detailPriceLabel}>Price</p>
            <p className={styles.detailPrice}>{nft.price} <span>{nft.currency}</span></p>
          </div>
          <div className={styles.detailActions}>
            <button
              className={`${styles.likeBtn} ${isLiked ? styles.liked : ''}`}
              onClick={() => onLike(nft.id)}
              aria-label={isLiked ? 'Unlike' : 'Like'}
              aria-pressed={isLiked}
            >
              {isLiked ? '♥' : '♡'} {nft.likes + (isLiked ? 1 : 0)}
            </button>
            <button
              className={styles.buyBtn}
              onClick={() => onBuy(nft)}
              aria-label={`Buy ${nft.title} for ${nft.price} ${nft.currency}`}
            >
              Buy Now
            </button>
          </div>
        </div>

        <p className={styles.tokenInfo}>Token #{nft.tokenId}</p>
      </div>
    </div>
  );
}

// Create NFT drawer content
function CreateDrawerContent() {
  return (
    <div className={styles.createContent}>
      <div className={styles.createIcon}>✦</div>
      <h3 className={styles.createTitle}>NFT Minting</h3>
      <p className={styles.createDesc}>
        Upload your artwork, set a price, and mint it directly to the blockchain.
        Your art becomes a unique, verifiable digital asset.
      </p>
      <ul className={styles.createSteps}>
        {[
          ['📁', 'Upload your artwork (JPG, PNG, GIF, MP4, GLB)'],
          ['📝', 'Add title, description, and tags'],
          ['💰', 'Set your price in ETH'],
          ['⛓', 'Mint to Ethereum mainnet'],
        ].map(([icon, text]) => (
          <li key={text as string} className={styles.createStep}>
            <span className={styles.stepIcon}>{icon}</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <p className={styles.createComingSoon}>Full minting coming soon ✦</p>
    </div>
  );
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const wallet = useWallet();

  const [page, setPage] = useState<Page>('feed');
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [likedNFTs, setLikedNFTs] = useState<Set<string>>(() => new Set(['2', '6', '8', '11']));
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);

  const handleLike = useCallback((id: string) => {
    setLikedNFTs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleBuy = useCallback((nft: NFT) => {
    setSelectedNFT(null);

    const tx: Transaction = {
      hash: '0x' + Math.random().toString(16).slice(2, 18),
      status: 'pending',
      type: 'purchase',
      nft,
      amount: nft.price,
      timestamp: new Date(),
    };
    setTransaction(tx);

    // Simulate blockchain confirmation (2s)
    setTimeout(() => {
      setTransaction(prev => (prev ? { ...prev, status: 'confirmed' } : null));
    }, 2000);
  }, []);

  const sharedProps = { likedNFTs, onLike: handleLike, theme, toggleTheme, wallet };

  return (
    <div className={styles.app}>
      {/* Page routing */}
      <div className={styles.pageContainer}>
        {page === 'feed'    && <Feed    {...sharedProps} onNFTClick={setSelectedNFT} />}
        {page === 'explore' && <Explore {...sharedProps} onNFTClick={setSelectedNFT} />}
        {page === 'profile' && <Profile {...sharedProps} onNFTClick={setSelectedNFT} />}
      </div>

      {/* NFT Detail drawer */}
      <BottomDrawer
        isOpen={!!selectedNFT}
        onClose={() => setSelectedNFT(null)}
      >
        {selectedNFT && (
          <NFTDetail
            nft={selectedNFT}
            isLiked={likedNFTs.has(selectedNFT.id)}
            onLike={handleLike}
            onBuy={handleBuy}
          />
        )}
      </BottomDrawer>

      {/* Create drawer */}
      <BottomDrawer
        isOpen={createDrawerOpen}
        onClose={() => setCreateDrawerOpen(false)}
        title="Create NFT"
      >
        <CreateDrawerContent />
      </BottomDrawer>

      {/* Transaction status toast */}
      {transaction && (
        <TransactionStatus
          transaction={transaction}
          onDismiss={() => setTransaction(null)}
        />
      )}

      {/* Floating nav */}
      <FloatingNav
        currentPage={page}
        onNavigate={setPage}
        onCreateClick={() => setCreateDrawerOpen(true)}
      />
    </div>
  );
}
