import { decodeAddress } from '@polkadot/util-crypto';
import { ACCOUNT_ID_BYTES } from '../account';
import { EVM_ADDRESS_BYTES, isEvmAddress } from '../evm';

/** Whether an SS58 address is an EVM-derived account: its last 12 bytes are zero. */
export function isUnifiedAddress(addr: string): boolean {
    if (!addr || isEvmAddress(addr)) return false;
    try {
        const bytes = decodeAddress(addr);
        if (bytes.length !== ACCOUNT_ID_BYTES) return false;
        return bytes.slice(EVM_ADDRESS_BYTES, ACCOUNT_ID_BYTES).every((b) => b === 0x00);
    } catch {
        return false;
    }
}
