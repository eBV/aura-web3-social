import { useQuery } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'
import { getOwnedNFTs } from '../lib/alchemy'
import type { NFT } from '../types'

/** Converts an Ethereum address to a deterministic avatar URL (effigy.im). */
export function walletAvatar(address: string): string {
  return `https://effigy.im/a/${address}.svg`
}

export function useOwnedNFTs() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()

  return useQuery<NFT[]>({
    queryKey: ['owned-nfts', address, chainId],
    enabled:  isConnected && !!address,
    staleTime: 5 * 60 * 1000, // 5 min — NFT ownership doesn't change often

    queryFn: async () => {
      const items = await getOwnedNFTs(address!, chainId)
      return items.map((n): NFT => ({
        id:              n.id,
        title:           n.title,
        artist:          'You',
        artistAvatar:    walletAvatar(address!),
        artistAddress:   address!,
        image:           n.image,
        price:           '—',
        currency:        'ETH',
        collection:      n.collection,
        contractAddress: n.contractAddress,
        tokenId:         n.tokenId,
        description:     n.description,
        tags:            n.attributes.slice(0, 3).map(a => a.trait_type.toLowerCase()),
      }))
    },
  })
}
