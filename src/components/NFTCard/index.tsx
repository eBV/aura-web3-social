import { useState, useRef } from 'react';
import { Heart, Zap } from 'lucide-react';
import type { NFT } from '../../types';
import { useIntersection } from '../../hooks/useIntersection';
import styles from './styles.module.css';

interface NFTCardProps {
  nft: NFT;
  isLiked: boolean;
  onLike: (id: string) => void;
  onClick: (nft: NFT) => void;
}

export function NFTCard({ nft, isLiked, onLike, onClick }: NFTCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [intersectionRef, isVisible] = useIntersection('200px');
  const articleRef = useRef<HTMLElement | null>(null);

  // Merge refs
  const setRefs = (el: HTMLElement | null) => {
    articleRef.current = el;
    (intersectionRef as React.MutableRefObject<HTMLElement | null>).current = el;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(nft);
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLike(nft.id);
  };

  const displayLikes = (nft.likes ?? 0) + (isLiked ? 1 : 0);

  return (
    <article
      ref={setRefs}
      className={styles.card}
      onClick={() => onClick(nft)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`${nft.title} by ${nft.artist}, ${nft.price} ${nft.currency}. ${displayLikes} likes.`}
    >
      {/* Image container */}
      <div className={styles.imageWrap}>
        {!imageLoaded && (
          <div className={`${styles.imagePlaceholder} skeleton`} aria-hidden="true" />
        )}
        {isVisible && (
          <img
            src={nft.image}
            alt={nft.title}
            className={`${styles.image} ${imageLoaded ? styles.imageLoaded : styles.imageLoading}`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            width={600}
            height={600}
          />
        )}
        {/* Quick-buy overlay */}
        <div className={styles.overlay} aria-hidden="true">
          <span className={styles.overlayPrice}>
            <Zap size={12} />
            {nft.price} {nft.currency}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <div className={styles.artistRow}>
          <img
            src={nft.artistAvatar}
            alt=""
            className={styles.avatar}
            aria-hidden="true"
            width={24}
            height={24}
          />
          <span className={styles.artistName}>{nft.artist}</span>
        </div>

        <h3 className={styles.title}>{nft.title}</h3>

        <div className={styles.footer}>
          <div className={styles.priceGroup}>
            <span className={styles.priceValue}>{nft.price}</span>
            <span className={styles.priceCurrency}>{nft.currency}</span>
          </div>
          <button
            className={`${styles.likeBtn} ${isLiked ? styles.liked : ''}`}
            onClick={handleLike}
            aria-label={`${isLiked ? 'Unlike' : 'Like'} ${nft.title}`}
            aria-pressed={isLiked}
          >
            <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{displayLikes}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
