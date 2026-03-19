import { http, createConfig } from 'wagmi'
import { mainnet, base, polygon } from 'wagmi/chains'
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors'

const ALCHEMY_KEY = import.meta.env.VITE_ALCHEMY_API_KEY || 'demo'
const WC_PROJECT_ID = import.meta.env.VITE_WC_PROJECT_ID as string | undefined

export const wagmiConfig = createConfig({
  chains: [mainnet, base, polygon],
  connectors: [
    injected(),
    ...(WC_PROJECT_ID ? [walletConnect({ projectId: WC_PROJECT_ID })] : []),
    coinbaseWallet({ appName: 'AURA' }),
  ],
  transports: {
    [mainnet.id]: http(`https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`),
    [base.id]:    http(`https://base-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`),
    [polygon.id]: http(`https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`),
  },
})
