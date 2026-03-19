import { Wallet, LogOut, Loader } from 'lucide-react';
import type { WalletState } from '../../types';
import styles from './styles.module.css';

interface WalletConnectProps {
  wallet: WalletState;
}

export function WalletConnect({ wallet }: WalletConnectProps) {
  const { isConnected, isConnecting, truncatedAddress, balance, connect, disconnect } = wallet;

  if (isConnecting) {
    return (
      <button className={`${styles.btn} ${styles.connecting}`} disabled aria-label="Connecting wallet…">
        <Loader size={16} className={styles.spinner} aria-hidden="true" />
        <span>Connecting…</span>
      </button>
    );
  }

  if (isConnected && truncatedAddress) {
    return (
      <div className={styles.connectedGroup}>
        <div className={styles.addressBadge} aria-label={`Connected: ${truncatedAddress}, balance ${balance} ETH`}>
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.address}>{truncatedAddress}</span>
          <span className={styles.balance}>{balance} ETH</span>
        </div>
        <button
          className={styles.disconnectBtn}
          onClick={disconnect}
          aria-label="Disconnect wallet"
          title="Disconnect"
        >
          <LogOut size={14} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button className={styles.btn} onClick={connect} aria-label="Connect your wallet">
      <Wallet size={16} aria-hidden="true" />
      <span>Connect</span>
    </button>
  );
}
