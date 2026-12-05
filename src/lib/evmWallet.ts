import { getAddress, isAddress, verifyMessage } from 'viem';

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isRabby?: boolean;
  isTrust?: boolean;
}

export interface EvmWalletOption {
  id: string;
  name: string;
  icon?: string;
  provider: Eip1193Provider;
}

interface Eip6963AnnounceDetail {
  info: {
    uuid: string;
    name: string;
    icon?: string;
    rdns?: string;
  };
  provider: Eip1193Provider;
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

export function formatShortWallet(address?: string | null): string {
  if (!address || address.length < 10) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function discoverEvmWallets(): Promise<EvmWalletOption[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve([]);
      return;
    }

    const found = new Map<string, EvmWalletOption>();

    const onAnnounce = (event: Event) => {
      const detail = (event as CustomEvent<Eip6963AnnounceDetail>).detail;
      if (!detail?.provider?.request || !detail?.info?.name) return;
      const key = detail.info.rdns || detail.info.uuid || detail.info.name;
      if (!found.has(key)) {
        found.set(key, {
          id: key,
          name: detail.info.name,
          icon: detail.info.icon,
          provider: detail.provider,
        });
      }
    };

    window.addEventListener('eip6963:announceProvider', onAnnounce);
    window.dispatchEvent(new Event('eip6963:requestProvider'));

    window.setTimeout(() => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce);

      if (found.size === 0 && window.ethereum?.request) {
        const eth = window.ethereum;
        const name = eth.isRabby
          ? 'Rabby Wallet'
          : eth.isCoinbaseWallet
          ? 'Coinbase Wallet'
          : eth.isTrust
          ? 'Trust Wallet'
          : eth.isMetaMask
          ? 'MetaMask'
          : 'Browser EVM Wallet';
        found.set('window-ethereum', {
          id: 'window-ethereum',
          name,
          provider: eth,
        });
      }

      resolve(Array.from(found.values()));
    }, 120);
  });
}

function createLoginNonce(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 14);
}

export async function connectAndVerifyEvmWallet(
  selectedProvider?: Eip1193Provider
): Promise<{ address: `0x${string}`; shortAddress: string }> {
  let provider = selectedProvider;
  if (!provider) {
    const wallets = await discoverEvmWallets();
    provider = wallets[0]?.provider || window.ethereum;
  }

  if (!provider?.request) {
    throw new Error(
      'No EVM wallet detected. Open in MetaMask, Rabby, Coinbase Wallet, or install a browser wallet extension.'
    );
  }

  const rawAccounts = await provider.request({ method: 'eth_requestAccounts' });
  const firstAccount = Array.isArray(rawAccounts) ? String(rawAccounts[0] || '') : '';
  if (!isAddress(firstAccount)) {
    throw new Error('No EVM wallet account was authorized.');
  }

  const checksummed = getAddress(firstAccount);
  const nonce = createLoginNonce();
  const origin =
    typeof window !== 'undefined' ? window.location.host : 'quidproquo.app';
  const issuedAt = new Date().toISOString();

  const message = [
    'Sign in to quidproquo.',
    '',
    `Domain: ${origin}`,
    `Wallet: ${checksummed}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join('\n');

  const rawSig = await provider.request({
    method: 'personal_sign',
    params: [message, checksummed],
  });

  if (typeof rawSig !== 'string' || !rawSig.startsWith('0x')) {
    throw new Error('Wallet signature was not returned.');
  }

  const isValid = await verifyMessage({
    address: checksummed,
    message,
    signature: rawSig as `0x${string}`,
  });

  if (!isValid) {
    throw new Error('EVM wallet signature verification failed.');
  }

  return {
    address: checksummed,
    shortAddress: formatShortWallet(checksummed),
  };
}
