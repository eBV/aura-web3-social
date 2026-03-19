export interface NFT {
  id:               string
  title:            string
  artist:           string     // display name (collection or ENS)
  artistAvatar:     string
  artistAddress:    string
  image:            string
  price:            string     // '—' when unlisted
  currency:         string     // 'ETH', 'WETH', 'USDC', etc.
  priceUsd?:        string     // formatted USD e.g. "$2,400"
  likes?:           number     // social layer (local state, not on-chain)
  collection:       string
  description:      string
  tokenId:          string
  contractAddress:  string
  tags:             string[]
  createdAt?:       Date
  marketplace?:     string     // 'OpenSea', 'Blur', etc.
  marketplaceIcon?: string
}

export interface Artist {
  id:        string
  name:      string
  handle:    string
  avatar:    string
  cover:     string
  bio:       string
  address:   string
  artworks:  number
  followers: number
  following: number
  ethEarned: string
  verified:  boolean
  nftIds:    string[]
}

export type TransactionStatus = 'pending' | 'confirmed' | 'failed' | 'idle'

export interface Transaction {
  hash:      string
  status:    TransactionStatus
  type:      'mint' | 'purchase' | 'transfer' | 'approve'
  nft?:      NFT
  amount?:   string
  timestamp: Date
}

export type Page  = 'feed' | 'explore' | 'profile'
export type Theme = 'light' | 'dark'

export interface WalletState {
  address:          string | null
  isConnected:      boolean
  isConnecting:     boolean
  balance:          string
  truncatedAddress: string | null
  connect:          () => Promise<void>
  disconnect:       () => void
}
