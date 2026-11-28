import { decodeAddress } from '@polkadot/util-crypto';
import { isEvmAddress } from '../evm';
import { ACCOUNT_ID_BYTES } from './account-id-bytes';

/** Whether `addr` is an SS58 address of a 32-byte account (an EVM address is not). */
export function isSubstrateAddress(addr: string): boolean {
    if (!addr || typeof addr !== 'string' || isEvmAddress(addr)) return false;
    if (addr.length < 40 || addr.length > 60) return false;
    try {
        return decodeAddress(addr).length === ACCOUNT_ID_BYTES;
    } catch {
        return false;
    }
}
