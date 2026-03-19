import { useState } from 'react'
import { Copy, ExternalLink, CheckCircle, Wallet } from 'lucide-react'
import { useAccount, useBalance, useEnsName, useEnsAvatar, useChainId } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { ThemeToggle } from '../../components/ThemeToggle'
import { WalletConnect } from '../../components/WalletConnect'
import { NFTCard } from '../../components/NFTCard'
import { SkeletonLoader } from '../../components/SkeletonLoader'
import { useOwnedNFTs } from '../../hooks/useOwnedNFTs'
import { MOCK_NFTS } from '../../mockData'
import { walletAvatar } from '../../hooks/useOwnedNFTs'
import type { NFT, Theme } from '../../types'
import styles from './styles.module.css'

interface ProfileProps {
  onNFTClick:  (nft: NFT) => void
  likedNFTs:   Set<string>
  onLike:      (id: string) => void
  theme:       Theme
  toggleTheme: () => void
}

type Tab = 'owned' | 'liked'

export function Profile({ onNFTClick, likedNFTs, onLike, theme, toggleTheme }: ProfileProps) {
  const [activeTab, setActiveTab] = useState<Tab>('owned')
  const [copied, setCopied]       = useState(false)

  const { address, isConnected } = useAccount()
  const chainId                  = useChainId()
  const { data: balance }        = useBalance({ address })
  const { data: ensName }        = useEnsName({ address, chainId: 1 }) // ENS only on mainnet
  const { data: ensAvatar }      = useEnsAvatar({ name: ensName ?? undefined, chainId: 1 })
  const { data: ownedNFTs = [], isLoading, isError } = useOwnedNFTs()

  const likedNFTsList = MOCK_NFTS.filter(n => likedNFTs.has(n.id))
  const tabNFTs: Record<Tab, NFT[]> = {
    owned: ownedNFTs,
    liked: likedNFTsList,
  }

  const displayName    = ensName ?? (address ? `${address.slice(0, 6)}…${address.slice(-4)}` : 'Anonymous')
  const avatarSrc      = ensAvatar ?? (address ? walletAvatar(address) : '')
  const balanceDisplay = balance ? `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}` : '—'
  const etherscanBase  = chainId === 137 ? 'https://polygonscan.com'
                       : chainId === 8453 ? 'https://basescan.org'
                       : 'https://etherscan.io'

  const TABS: { id: Tab; label: string; count: number }[] = [
    { id: 'owned', label: 'Owned',  count: ownedNFTs.length },
    { id: 'liked', label: 'Liked',  count: likedNFTsList.length },
  ]

  const copyAddress = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Not connected ────────────────────────────────────────────────────────
  if (!isConnected) {
    return (
      <div className={styles.page}>
        <div className={styles.headerActions}>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        <div className={styles.notConnected}>
          <div className={styles.notConnectedIcon}><Wallet size={40} /></div>
          <h1 className={styles.notConnectedTitle}>Connect your wallet</h1>
          <p className={styles.notConnectedSub}>
            See your on-chain NFT collection and liked artworks
          </p>
          <ConnectButton label="Connect Wallet" />
        </div>
        <div className={styles.navSpacer} aria-hidden="true" />
      </div>
    )
  }

  // ── Connected ────────────────────────────────────────────────────────────
  return (
    <div className={styles.page}>
      {/* Header actions */}
      <div className={styles.headerActions}>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
        <WalletConnect />
      </div>

      {/* Cover — uses ENS avatar as blurred cover, or a gradient */}
      <div className={styles.cover}>
        {ensAvatar
          ? <img src={ensAvatar} alt="" className={styles.coverImg} aria-hidden="true" loading="eager" />
          : <div className={styles.coverGradient} aria-hidden="true" />
        }
        <div className={styles.coverOverlay} aria-hidden="true" />
      </div>

      {/* Profile info */}
      <div className={styles.profileSection}>
        <div className={styles.avatarWrap}>
          <img
            src={avatarSrc}
            alt={displayName}
            className={styles.avatar}
            width={80}
            height={80}
          />
        </div>

        <h1 className={styles.name}>{displayName}</h1>
        {ensName && <p className={styles.handle}>{address ? `${address.slice(0, 6)}…${address.slice(-4)}` : ''}</p>}

        {/* Address row */}
        <div className={styles.addressRow}>
          <code className={styles.address}>
            {address ? `${address.slice(0, 8)}…${address.slice(-6)}` : ''}
          </code>
          <button
            className={styles.copyBtn}
            onClick={copyAddress}
            aria-label={copied ? 'Copied!' : 'Copy address'}
          >
            {copied ? <CheckCircle size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          </button>
          <a
            href={`${etherscanBase}/address/${address}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.externalBtn}
            aria-label="View on block explorer"
          >
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        {/* Stats */}
        <div className={styles.stats} role="list" aria-label="Wallet statistics">
          {[
            { label: 'NFTs',     value: isLoading ? '…' : String(ownedNFTs.length) },
            { label: 'Balance',  value: balanceDisplay },
            { label: 'Liked',    value: String(likedNFTs.size) },
            { label: 'Network',  value: chainId === 1 ? 'ETH' : chainId === 137 ? 'MATIC' : 'BASE' },
          ].map(stat => (
            <div key={stat.label} className={styles.stat} role="listitem">
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Alchemy error */}
      {isError && (
        <div className={styles.apiError} role="alert">
          ⚠ Alchemy API unavailable. Set <code>VITE_ALCHEMY_API_KEY</code> to load your NFTs.
        </div>
      )}

      {/* Tabs */}
      <div className={styles.tabBar} role="tablist" aria-label="Profile tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            role="tab"
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
          >
            {tab.label}
            <span className={styles.tabCount}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Tab panel */}
      <div
        id={`tabpanel-${activeTab}`}
        role="tabpanel"
        aria-label={`${activeTab} artworks`}
        className={styles.tabPanel}
      >
        {isLoading && activeTab === 'owned' ? (
          <div className={styles.grid}><SkeletonLoader count={4} /></div>
        ) : tabNFTs[activeTab].length > 0 ? (
          <div className={styles.grid}>
            {tabNFTs[activeTab].map(nft => (
              <NFTCard
                key={nft.id}
                nft={nft}
                isLiked={likedNFTs.has(nft.id)}
                onLike={onLike}
                onClick={onNFTClick}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p className={styles.emptyIcon}>{activeTab === 'liked' ? '💛' : '🎨'}</p>
            <p className={styles.emptyText}>
              {activeTab === 'liked' ? 'No liked artworks yet' : 'No NFTs found on this network'}
            </p>
            <p className={styles.emptySub}>
              {activeTab === 'liked'
                ? 'Heart artworks in the feed to save them here'
                : 'Try switching to the network where your NFTs live'}
            </p>
          </div>
        )}
      </div>

      <div className={styles.navSpacer} aria-hidden="true" />
    </div>
  )
}
