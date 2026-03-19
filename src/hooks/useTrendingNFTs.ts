import { useQuery } from '@tanstack/react-query'
import { getTrendingTokens, searchTokens } from '../lib/reservoir'
import type { ReservoirToken } from '../lib/reservoir'
import { MOCK_NFTS } from '../mockData'
import type { NFT } from '../types'

function toNFT(t: ReservoirToken): NFT {
  return {
    id:              t.id,
    title:           t.title,
    artist:          t.artistName,
    artistAvatar:    t.artistAvatar || `https://effigy.im/a/${t.artistAddress}.svg`,
    artistAddress:   t.artistAddress,
    image:           t.image,
    price:           t.price,
    priceUsd:        t.priceUsd,
    currency:        t.currency,
    likes:           0,
    collection:      t.collection,
    contractAddress: t.contractAddress,
    tokenId:         t.tokenId,
    description:     t.description,
    tags:            t.tags,
    marketplace:     t.marketplace,
    marketplaceIcon: t.marketplaceIcon,
  }
}

export function useTrendingNFTs(limit = 20) {
  return useQuery<NFT[]>({
    queryKey:     ['trending-nfts', limit],
    staleTime:    2 * 60 * 1000,
    retry:        2,
    // Show mock data instantly while real data loads
    placeholderData: MOCK_NFTS,

    queryFn: async () => {
      const tokens = await getTrendingTokens(limit)
      return tokens.map(toNFT)
    },
  })
}

export function useSearchNFTs(query: string) {
  return useQuery<NFT[]>({
    queryKey:  ['search-nfts', query],
    enabled:   query.length >= 2,
    staleTime: 60 * 1000,
    retry:     1,

    queryFn: async () => {
      const tokens = await searchTokens(query)
      return tokens.map(toNFT)
    },
  })
}
