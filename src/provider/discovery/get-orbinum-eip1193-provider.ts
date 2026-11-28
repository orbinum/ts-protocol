import type { Eip1193Provider } from '../eip1193';
import { ORBINUM_WALLET_RDNS } from '../eip6963';
import { requestEip6963Providers } from '../eip6963';
import { getOrbinumProvider } from './get-orbinum-provider';

const injectedEthereum = (): Eip1193Provider | null => {
    try {
        return getOrbinumProvider()?.ethereum ?? null;
    } catch {
        return null;
    }
};

/**
 * Orbinum Wallet's EIP-1193 provider, for viem or ethers: found through EIP-6963 by
 * its `rdns`, never by `window.ethereum`, which another wallet may own. Discovery is
 * not authenticated (any script can announce Orbinum's `rdns`), so when several
 * announcements claim it, only the one that is also `window.orbinum.ethereum` is
 * taken, and none if no claimant is; with no announcement at all, falls back to
 * `window.orbinum.ethereum`. Null when the wallet is not on the page.
 */
export async function getOrbinumEip1193Provider(
    options: { timeoutMs?: number } = {}
): Promise<Eip1193Provider | null> {
    const announced = await requestEip6963Providers(options);
    const claims = announced.filter((detail) => detail.info.rdns === ORBINUM_WALLET_RDNS);
    const injected = injectedEthereum();
    if (claims.length === 0) return injected;
    if (claims.length === 1) return claims[0]!.provider;
    return claims.some((detail) => detail.provider === injected) ? injected : null;
}
