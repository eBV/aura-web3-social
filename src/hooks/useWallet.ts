import { useState, useCallback } from 'react';
import type { WalletState } from '../types';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<string[]>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

export function useWallet(): WalletState {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [balance, setBalance] = useState('0.00');

  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts[0]) {
          setAddress(accounts[0]);
          // Mock balance — real app would call eth_getBalance
          setBalance((Math.random() * 10 + 0.5).toFixed(3));
        }
      } else {
        // Demo mode: simulate wallet connection delay
        await new Promise<void>(resolve => setTimeout(resolve, 900));
        setAddress('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
        setBalance('3.421');
      }
    } catch (err) {
      console.warn('Wallet connection rejected', err);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setBalance('0.00');
  }, []);

  const truncatedAddress = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : null;

  return {
    address,
    isConnected: !!address,
    isConnecting,
    balance,
    truncatedAddress,
    connect,
    disconnect,
  };
}
