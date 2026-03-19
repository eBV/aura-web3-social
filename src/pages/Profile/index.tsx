import { useState } from 'react';
import { Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { ThemeToggle } from '../../components/ThemeToggle';
import { WalletConnect } from '../../components/WalletConnect';
import { NFTCard } from '../../components/NFTCard';
import { MOCK_ARTISTS, MOCK_NFTS } from '../../mockData';
import type { NFT, Theme, WalletState } from '../../types';
import styles from './styles.module.css';

interface ProfileProps {
  onNFTClick: (nft: NFT) => void;
  likedNFTs: Set<string>;
  onLike: (id: string) => void;
  theme: Theme;
  toggleTheme: () => void;
  wallet: WalletState;
}

type Tab = 'created' | 'owned' | 'liked';

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function Profile({ onNFTClick, likedNFTs, onLike, theme, toggleTheme, wallet }: ProfileProps) {
  const [activeTab, setActiveTab] = useState<Tab>('created');
  const [copied, setCopied] = useState(false);

  // Use connected wallet's address to pick artist, else default to first artist
  const artist = wallet.isConnected
    ? MOCK_ARTISTS.find(a => a.address.toLowerCase() === wallet.address?.toLowerCase()) ?? MOCK_ARTISTS[0]
    : MOCK_ARTISTS[0];

  const displayAddress = wallet.isConnected ? wallet.truncatedAddress! : `${artist.address.slice(0, 6)}…${artist.address.slice(-4)}`;

  const createdNFTs = MOCK_NFTS.filter(n => n.artistAddress === artist.address);
  const ownedNFTs   = MOCK_NFTS.filter(n => artist.nftIds.includes(n.id));
  const likedNFTsList = MOCK_NFTS.filter(n => likedNFTs.has(n.id));

  const tabNFTs: Record<Tab, NFT[]> = {
    created: createdNFTs,
    owned:   ownedNFTs,
    liked:   likedNFTsList,
  };

  const copyAddress = async () => {
    await navigator.clipboard.writeText(artist.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const TABS: { id: Tab; label: string; count: number }[] = [
    { id: 'created', label: 'Created', count: createdNFTs.length },
    { id: 'owned',   label: 'Owned',   count: ownedNFTs.length },
    { id: 'liked',   label: 'Liked',   count: likedNFTsList.length },
  ];

  return (
    <div className={styles.page}>
      {/* Floating header actions */}
      <div className={styles.headerActions}>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
        <WalletConnect wallet={wallet} />
      </div>

      {/* Cover image */}
      <div className={styles.cover}>
        <img
          src={artist.cover}
          alt=""
          className={styles.coverImg}
          aria-hidden="true"
          loading="eager"
        />
        <div className={styles.coverOverlay} aria-hidden="true" />
      </div>

      {/* Profile info */}
      <div className={styles.profileSection}>
        <div className={styles.avatarWrap}>
          <img
            src={artist.avatar}
            alt={artist.name}
            className={styles.avatar}
            width={80}
            height={80}
          />
          {artist.verified && (
            <span className={styles.verified} aria-label="Verified artist">
              <CheckCircle size={16} aria-hidden="true" />
            </span>
          )}
        </div>

        <h1 className={styles.name}>{artist.name}</h1>
        <p className={styles.handle}>{artist.handle}</p>

        {/* Address row */}
        <div className={styles.addressRow}>
          <code className={styles.address}>{displayAddress}</code>
          <button
            className={styles.copyBtn}
            onClick={copyAddress}
            aria-label={copied ? 'Copied!' : 'Copy address'}
          >
            {copied
              ? <CheckCircle size={14} aria-hidden="true" />
              : <Copy size={14} aria-hidden="true" />
            }
          </button>
          <a
            href={`https://etherscan.io/address/${artist.address}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.externalBtn}
            aria-label="View on Etherscan"
          >
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        <p className={styles.bio}>{artist.bio}</p>

        {/* Stats */}
        <div className={styles.stats} role="list" aria-label="Profile statistics">
          {[
            { label: 'Artworks',  value: artist.artworks },
            { label: 'Followers', value: formatNumber(artist.followers) },
            { label: 'Following', value: formatNumber(artist.following) },
            { label: 'ETH',       value: artist.ethEarned },
          ].map(stat => (
            <div key={stat.label} className={styles.stat} role="listitem">
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabBar} role="tablist" aria-label="Profile content tabs">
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
        {tabNFTs[activeTab].length > 0 ? (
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
            <p className={styles.emptyIcon}>
              {activeTab === 'liked' ? '💛' : '🎨'}
            </p>
            <p className={styles.emptyText}>
              {activeTab === 'liked' ? 'No liked artworks yet' : 'No artworks yet'}
            </p>
            <p className={styles.emptySub}>
              {activeTab === 'liked'
                ? 'Heart artworks in the feed to save them here'
                : 'Start creating to showcase your work'
              }
            </p>
          </div>
        )}
      </div>

      <div className={styles.navSpacer} aria-hidden="true" />
    </div>
  );
}
