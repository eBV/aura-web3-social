import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Wallet, LogOut, ChevronDown } from 'lucide-react'
import styles from './styles.module.css'

/**
 * Wraps RainbowKit's ConnectButton.Custom to match AURA's design tokens.
 * No props needed — reads wallet state from wagmi context.
 */
export function WalletConnect() {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted }) => {
        const connected = mounted && account && chain

        if (!mounted) {
          return (
            <div className={styles.btn} aria-hidden="true" style={{ opacity: 0 }}>
              <Wallet size={16} />
              <span>Connect</span>
            </div>
          )
        }

        if (!connected) {
          return (
            <button
              className={styles.btn}
              onClick={openConnectModal}
              type="button"
              aria-label="Connect your wallet"
            >
              <Wallet size={16} aria-hidden="true" />
              <span>Connect</span>
            </button>
          )
        }

        if (chain.unsupported) {
          return (
            <button
              className={`${styles.btn} ${styles.wrongNetwork}`}
              onClick={openChainModal}
              type="button"
              aria-label="Wrong network — click to switch"
            >
              Wrong network
            </button>
          )
        }

        return (
          <div className={styles.connectedGroup}>
            {/* Chain switcher */}
            {chain.hasIcon && (
              <button
                className={styles.chainBtn}
                onClick={openChainModal}
                type="button"
                aria-label={`Switch network (current: ${chain.name})`}
                title={chain.name}
              >
                <img
                  src={chain.iconUrl}
                  alt={chain.name}
                  className={styles.chainIcon}
                />
                <ChevronDown size={12} aria-hidden="true" />
              </button>
            )}

            {/* Account / balance */}
            <button
              className={styles.addressBadge}
              onClick={openAccountModal}
              type="button"
              aria-label={`Account: ${account.displayName}${account.displayBalance ? `, balance ${account.displayBalance}` : ''}`}
            >
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.address}>{account.displayName}</span>
              {account.displayBalance && (
                <span className={styles.balance}>{account.displayBalance}</span>
              )}
              <LogOut size={12} className={styles.logoutIcon} aria-hidden="true" />
            </button>
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
