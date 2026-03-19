import { useState, useCallback } from 'react'
import { darkTheme, lightTheme, RainbowKitProvider } from '@rainbow-me/rainbowkit'
import { FloatingNav } from './components/FloatingNav'
import { TransactionStatus } from './components/TransactionStatus'
import { BottomDrawer } from './components/BottomDrawer'
import { Feed } from './pages/Feed'
import { Explore } from './pages/Explore'
import { Profile } from './pages/Profile'
import { useTheme } from './hooks/useTheme'
import type { Page, NFT, Transaction } from './types'
import styles from './App.module.css'

// ── NFT Detail shown in BottomDrawer ─────────────────────────────────────

function NFTDetail({
  nft, isLiked, onLike, onBuy,
}: {
  nft: NFT; isLiked: boolean
  onLike: (id: string) => void
  onBuy:  (nft: NFT)  => void
}) {
  const hasPrice = nft.price !== '—'

  return (
    <div className={styles.nftDetail}>
      <img src={nft.image} alt={nft.title} className={styles.detailImg} loading="lazy" />

      <div className={styles.detailMeta}>
        <div className={styles.detailArtist}>
          <img src={nft.artistAvatar} alt="" className={styles.detailAvatar} aria-hidden="true" />
          <div>
            <p className={styles.detailArtistName}>{nft.artist}</p>
            <p className={styles.detailCollection}>{nft.collection}</p>
          </div>
        </div>

        <h3 className={styles.detailTitle}>{nft.title}</h3>
        {nft.description && <p className={styles.detailDesc}>{nft.description}</p>}

        {nft.tags.length > 0 && (
          <div className={styles.detailTags}>
            {nft.tags.map(tag => <span key={tag} className={styles.tag}>#{tag}</span>)}
          </div>
        )}

        {/* Source marketplace badge */}
        {nft.marketplace && (
          <div className={styles.marketplaceBadge}>
            {nft.marketplaceIcon && (
              <img src={nft.marketplaceIcon} alt="" width={14} height={14} aria-hidden="true" />
            )}
            <span>Listed on {nft.marketplace}</span>
          </div>
        )}

        <div className={styles.detailFooter}>
          <div>
            <p className={styles.detailPriceLabel}>{hasPrice ? 'Floor Price' : 'Not Listed'}</p>
            {hasPrice && (
              <p className={styles.detailPrice}>
                {nft.price} <span>{nft.currency}</span>
                {nft.priceUsd && <span className={styles.priceUsd}>{nft.priceUsd}</span>}
              </p>
            )}
          </div>
          <div className={styles.detailActions}>
            <button
              className={`${styles.likeBtn} ${isLiked ? styles.liked : ''}`}
              onClick={() => onLike(nft.id)}
              aria-label={isLiked ? 'Unlike' : 'Like'}
              aria-pressed={isLiked}
            >
              {isLiked ? '♥' : '♡'} {(nft.likes ?? 0) + (isLiked ? 1 : 0)}
            </button>
            {hasPrice && (
              <button
                className={styles.buyBtn}
                onClick={() => onBuy(nft)}
                aria-label={`Buy ${nft.title} for ${nft.price} ${nft.currency}`}
              >
                Buy Now
              </button>
            )}
          </div>
        </div>

        <p className={styles.tokenInfo}>
          {nft.contractAddress.slice(0, 10)}…{nft.contractAddress.slice(-6)} · #{nft.tokenId}
        </p>
      </div>
    </div>
  )
}

// ── Create drawer ─────────────────────────────────────────────────────────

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
          ['⛓', 'Mint to Ethereum, Base, or Polygon'],
        ].map(([icon, text]) => (
          <li key={text as string} className={styles.createStep}>
            <span className={styles.stepIcon}>{icon}</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <p className={styles.createComingSoon}>Full minting coming soon ✦</p>
    </div>
  )
}

// ── Root App ──────────────────────────────────────────────────────────────

export function App() {
  const { theme, toggleTheme } = useTheme()

  const [page,            setPage]            = useState<Page>('feed')
  const [selectedNFT,     setSelectedNFT]     = useState<NFT | null>(null)
  const [transaction,     setTransaction]     = useState<Transaction | null>(null)
  const [likedNFTs,       setLikedNFTs]       = useState<Set<string>>(() => new Set())
  const [createDrawerOpen, setCreateDrawer]   = useState(false)

  const handleLike = useCallback((id: string) => {
    setLikedNFTs(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else              next.add(id)
      return next
    })
  }, [])

  const handleBuy = useCallback((nft: NFT) => {
    setSelectedNFT(null)
    const tx: Transaction = {
      hash:      '0x' + crypto.getRandomValues(new Uint8Array(8)).reduce((a, b) => a + b.toString(16).padStart(2, '0'), ''),
      status:    'pending',
      type:      'purchase',
      nft,
      amount:    nft.price,
      timestamp: new Date(),
    }
    setTransaction(tx)
    setTimeout(() => {
      setTransaction(prev => prev ? { ...prev, status: 'confirmed' } : null)
    }, 2000)
  }, [])

  // RainbowKit theme follows AURA's active theme
  const rkTheme = theme === 'dark'
    ? darkTheme({  accentColor: '#FFD166', accentColorForeground: '#121212', borderRadius: 'large' })
    : lightTheme({ accentColor: '#FFD166', accentColorForeground: '#121212', borderRadius: 'large' })

  const sharedProps = { likedNFTs, onLike: handleLike, theme, toggleTheme }

  return (
    <RainbowKitProvider theme={rkTheme} coolMode>
      <div className={styles.app}>
        <div className={styles.pageContainer}>
          {page === 'feed'    && <Feed    {...sharedProps} onNFTClick={setSelectedNFT} />}
          {page === 'explore' && <Explore {...sharedProps} onNFTClick={setSelectedNFT} />}
          {page === 'profile' && <Profile {...sharedProps} onNFTClick={setSelectedNFT} />}
        </div>

        <BottomDrawer isOpen={!!selectedNFT} onClose={() => setSelectedNFT(null)}>
          {selectedNFT && (
            <NFTDetail
              nft={selectedNFT}
              isLiked={likedNFTs.has(selectedNFT.id)}
              onLike={handleLike}
              onBuy={handleBuy}
            />
          )}
        </BottomDrawer>

        <BottomDrawer isOpen={createDrawerOpen} onClose={() => setCreateDrawer(false)} title="Create NFT">
          <CreateDrawerContent />
        </BottomDrawer>

        {transaction && (
          <TransactionStatus transaction={transaction} onDismiss={() => setTransaction(null)} />
        )}

        <FloatingNav currentPage={page} onNavigate={setPage} onCreateClick={() => setCreateDrawer(true)} />
      </div>
    </RainbowKitProvider>
  )
}
