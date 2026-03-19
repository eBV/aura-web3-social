import { useEffect } from 'react';
import { CheckCircle, XCircle, Loader, X } from 'lucide-react';
import type { Transaction } from '../../types';
import styles from './styles.module.css';

interface TransactionStatusProps {
  transaction: Transaction;
  onDismiss: () => void;
}

const STATUS_LABELS = {
  pending:   'Transaction Pending',
  confirmed: 'Transaction Confirmed',
  failed:    'Transaction Failed',
  idle:      '',
} as const;

const TX_TYPE_LABELS = {
  mint:     'Minting',
  purchase: 'Purchase',
  transfer: 'Transfer',
  approve:  'Approval',
} as const;

export function TransactionStatus({ transaction, onDismiss }: TransactionStatusProps) {
  const { status, type, nft, amount, hash } = transaction;

  // Auto-dismiss confirmed/failed after delay
  useEffect(() => {
    if (status === 'confirmed' || status === 'failed') {
      const timer = setTimeout(onDismiss, 4000);
      return () => clearTimeout(timer);
    }
  }, [status, onDismiss]);

  if (status === 'idle') return null;

  const truncatedHash = `${hash.slice(0, 10)}…${hash.slice(-6)}`;

  return (
    <div
      className={`${styles.toast} ${styles[status]}`}
      role="status"
      aria-live="polite"
      aria-label={STATUS_LABELS[status]}
    >
      <div className={styles.iconWrap} aria-hidden="true">
        {status === 'pending' && <Loader size={24} className={styles.spinner} />}
        {status === 'confirmed' && <CheckCircle size={24} />}
        {status === 'failed' && <XCircle size={24} />}
      </div>

      <div className={styles.content}>
        <p className={styles.label}>{STATUS_LABELS[status]}</p>
        <p className={styles.detail}>
          {TX_TYPE_LABELS[type]}{nft ? `: ${nft.title}` : ''}
          {amount ? ` · ${amount} ETH` : ''}
        </p>
        <p className={styles.hash}>{truncatedHash}</p>
      </div>

      <button
        className={styles.dismiss}
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
