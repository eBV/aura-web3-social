/**
 * Reservoir API — aggregated NFT marketplace data
 * Docs: https://docs.reservoir.tools/reference/overview
 * Covers OpenSea, Blur, LooksRare, X2Y2 listings in one request.
 */

const BASE = 'https://api.reservoir.tools'

function headers(): HeadersInit {
  const key = import.meta.env.VITE_RESERVOIR_API_KEY
  return {
    accept:            'application/json',
    ...(key ? { 'x-api-key': key } : {}),
  }
}

// ── Raw API shapes ────────────────────────────────────────────────────────

interface RawToken {
  token: {
    contract:    string
    tokenId:     string
    name?:       string
    image?:      string
    description?: string
    owner?:      string
    attributes?: Array<{ key: string; value: string }>
    collection: {
      id:    string
      name:  string
      image?: string
    }
  }
  market: {
    floorAsk?: {
      price?: {
        currency: { symbol: string }
        amount:   { decimal: number; usd: number }
      }
      source?: { name: string; icon?: string }
      maker?:  string
    }
  }
}

// ── Normalised output ─────────────────────────────────────────────────────

export interface ReservoirToken {
  id:              string
  title:           string
  artistName:      string   // collection name doubles as "artist" for feed
  artistAvatar:    string
  artistAddress:   string
  image:           string
  price:           string
  priceUsd:        string
  currency:        string
  collection:      string
  contractAddress: string
  tokenId:         string
  description:     string
  tags:            string[]
  marketplace:     string
  marketplaceIcon: string
}

function resolveMedia(url: string | undefined | null): string {
  if (!url) return ''
  if (url.startsWith('ipfs://'))  return `https://ipfs.io/ipfs/${url.slice(7)}`
  if (url.startsWith('ar://'))    return `https://arweave.net/${url.slice(5)}`
  return url
}

function normalise(t: RawToken): ReservoirToken {
  const floor = t.market.floorAsk
  return {
    id:              `${t.token.contract}-${t.token.tokenId}`,
    title:           t.token.name || `#${t.token.tokenId}`,
    artistName:      t.token.collection.name,
    artistAvatar:    resolveMedia(t.token.collection.image),
    artistAddress:   floor?.maker ?? t.token.owner ?? '',
    image:           resolveMedia(t.token.image),
    price:           floor?.price?.amount?.decimal != null
                       ? String(floor.price.amount.decimal)
                       : '—',
    priceUsd:        floor?.price?.amount?.usd != null
                       ? `$${floor.price.amount.usd.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                       : '',
    currency:        floor?.price?.currency?.symbol ?? 'ETH',
    collection:      t.token.collection.name,
    contractAddress: t.token.contract,
    tokenId:         t.token.tokenId,
    description:     t.token.description ?? '',
    tags:            (t.token.attributes ?? []).slice(0, 3).map(a => a.key.toLowerCase()),
    marketplace:     floor?.source?.name ?? '',
    marketplaceIcon: floor?.source?.icon ?? '',
  }
}

// ── Public API ────────────────────────────────────────────────────────────

export async function getTrendingTokens(
  limit = 20,
  period: '1h' | '6h' | '24h' | '7d' = '24h'
): Promise<ReservoirToken[]> {
  const params = new URLSearchParams({
    limit:               String(limit),
    period,
    normalizeRoyalties:  'false',
    sortBy:              'volume',
  })

  const res = await fetch(
    `${BASE}/tokens/trending/v1?${params}`,
    { headers: headers() }
  )

  if (!res.ok) throw new Error(`Reservoir trending ${res.status}`)
  const data: { tokens: RawToken[] } = await res.json()
  return data.tokens.filter(t => t.token.image).map(normalise)
}

export async function searchTokens(
  query: string,
  limit = 20
): Promise<ReservoirToken[]> {
  const params = new URLSearchParams({
    name:               query,
    limit:              String(limit),
    normalizeRoyalties: 'false',
    includeAttributes:  'true',
  })

  const res = await fetch(
    `${BASE}/tokens/v7?${params}`,
    { headers: headers() }
  )

  if (!res.ok) throw new Error(`Reservoir search ${res.status}`)
  const data: { tokens: RawToken[] } = await res.json()
  return data.tokens.filter(t => t.token.image).map(normalise)
}

export async function getCollectionTokens(
  contractAddress: string,
  limit = 20
): Promise<ReservoirToken[]> {
  const params = new URLSearchParams({
    collection:         contractAddress,
    limit:              String(limit),
    normalizeRoyalties: 'false',
    sortBy:             'floorAskPrice',
  })

  const res = await fetch(
    `${BASE}/tokens/v7?${params}`,
    { headers: headers() }
  )

  if (!res.ok) throw new Error(`Reservoir collection ${res.status}`)
  const data: { tokens: RawToken[] } = await res.json()
  return data.tokens.filter(t => t.token.image).map(normalise)
}
