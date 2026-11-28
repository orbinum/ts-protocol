import { decodeAddress } from '@polkadot/util-crypto';
import { toHex } from '../../encoding';
import { ACCOUNT_ID_BYTES } from './account-id-bytes';

/** An SS58 address as its `0x`-prefixed AccountId32 hex; null when it is not a 32-byte account. */
export function substrateSs58ToAccountIdHex(addr: string): string | null {
    if (!addr) return null;
    try {
        const bytes = decodeAddress(addr);
        return bytes.length === ACCOUNT_ID_BYTES ? toHex(bytes) : null;
    } catch {
        return null;
    }
}
