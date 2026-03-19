/**
 * Alchemy NFT REST API v3
 * Docs: https://docs.alchemy.com/reference/nft-api-quickstart
 * No SDK — raw fetch keeps the bundle lean.
 */

const NETWORK_MAP: Record<number, string> = {
  1:       'eth-mainnet',
  137:     'polygon-mainnet',
  8453:    'base-mainnet',
  11155111:'eth-sepolia',
}

function alchemyBase(chainId: number): string {
  const net = NETWORK_MAP[chainId] ?? 'eth-mainnet'
  const key = import.meta.env.VITE_ALCHEMY_API_KEY || 'demo'
  return `https://${net}.g.alchemy.com/nft/v3/${key}`
}

// ── Types from Alchemy's NFT API v3 response ──────────────────────────────

interface AlchemyImage {
  cachedUrl?:    string
  thumbnailUrl?: string
  pngUrl?:       string
  originalUrl?:  string
  contentType?:  string
}

interface AlchemyNFT {
  contract: {
    address:  string
    name?:    string
    symbol?:  string
  }
  tokenId:     string
  name?:       string
  description?: string
  image?:      AlchemyImage
  collection?: {
    name?:         string
    slug?:         string
    bannerImageUrl?: string
  }
  raw?: {
    metadata?: {
      attributes?: Array<{ trait_type: string; value: string }>
    }
  }
}

// ── Normalised output type ────────────────────────────────────────────────

export interface AlchemyNFTResult {
  id:                string
  title:             string
  image:             string
  collection:        string
  contractAddress:   string
  tokenId:           string
  description:       string
  attributes:        Array<{ trait_type: string; value: string }>
}

function resolveMedia(url: string | undefined): string {
  if (!url) return ''
  if (url.startsWith('ipfs://'))  return `https://ipfs.io/ipfs/${url.slice(7)}`
  if (url.startsWith('ar://'))    return `https://arweave.net/${url.slice(5)}`
  return url
}

function pickImage(img?: AlchemyImage): string {
  return resolveMedia(
    img?.cachedUrl ?? img?.thumbnailUrl ?? img?.pngUrl ?? img?.originalUrl
  )
}

export async function getOwnedNFTs(
  address: string,
  chainId = 1
): Promise<AlchemyNFTResult[]> {
  const params = new URLSearchParams({
    owner:            address,
    withMetadata:     'true',
    pageSize:         '50',
    'excludeFilters[]': 'SPAM',
  })

  const res = await fetch(
    `${alchemyBase(chainId)}/getNFTsForOwner?${params}`
  )

  if (!res.ok) {
    throw new Error(`Alchemy API ${res.status}: ${await res.text()}`)
  }

  const data: { ownedNfts: AlchemyNFT[] } = await res.json()

  return data.ownedNfts
    .filter(n => pickImage(n.image))
    .map(n => ({
      id:              `${n.contract.address}-${n.tokenId}`,
      title:           n.name || `#${n.tokenId}`,
      image:           pickImage(n.image),
      collection:      n.collection?.name ?? n.contract.name ?? 'Unknown',
      contractAddress: n.contract.address,
      tokenId:         n.tokenId,
      description:     n.description ?? '',
      attributes:      n.raw?.metadata?.attributes ?? [],
    }))
}
