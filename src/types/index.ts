export interface NFT {
  id: string;
  title: string;
  artist: string;
  artistAvatar: string;
  artistAddress: string;
  image: string;
  price: string;
  currency: 'ETH' | 'MATIC' | 'SOL';
  likes: number;
  isLiked: boolean;
  collection: string;
  description: string;
  tokenId: string;
  tags: string[];
  createdAt: Date;
}

export interface Artist {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  cover: string;
  bio: string;
  address: string;
  artworks: number;
  followers: number;
  following: number;
  ethEarned: string;
  verified: boolean;
  nftIds: string[];
}

export type TransactionStatus = 'pending' | 'confirmed' | 'failed' | 'idle';

export interface Transaction {
  hash: string;
  status: TransactionStatus;
  type: 'mint' | 'purchase' | 'transfer' | 'approve';
  nft?: NFT;
  amount?: string;
  timestamp: Date;
}

export type Page = 'feed' | 'explore' | 'profile';

export type Theme = 'light' | 'dark';

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  balance: string;
  truncatedAddress: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}
