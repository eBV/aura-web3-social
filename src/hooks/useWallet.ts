/**
 * Thin wagmi adapter — keeps WalletState interface intact for any remaining
 * consumers. The primary wallet UI is RainbowKit's ConnectButton.
 */
import { useAccount, useBalance, useDisconnect } from 'wagmi'
import type { WalletState } from '../types'

export function useWallet(): WalletState {
  const { address, isConnected } = useAccount()
  const { data: balance }        = useBalance({ address })
  const { disconnect }           = useDisconnect()

  return {
    address:          address ?? null,
    isConnected,
    isConnecting:     false, // managed by RainbowKit modal
    balance:          balance ? parseFloat(balance.formatted).toFixed(4) : '0.0000',
    truncatedAddress: address ? `${address.slice(0, 6)}…${address.slice(-4)}` : null,
    connect:          async () => {}, // RainbowKit's openConnectModal handles this
    disconnect,
  }
}
