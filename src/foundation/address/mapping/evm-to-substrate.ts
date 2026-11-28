import { encodeAddress } from '@polkadot/util-crypto';
import { fromHex } from '../../encoding';
import { ACCOUNT_ID_BYTES, ORBINUM_SS58_PREFIX } from '../account';
import { EVM_HEX_PATTERN } from '../evm';

/** The SS58 account the runtime derives from an EVM address (`H160 ++ [0x00; 12]`); null on invalid input. */
export function evmToSubstrate(addr: string): string | null {
    const hex = addr.startsWith('0x') ? addr.slice(2) : addr;
    if (!EVM_HEX_PATTERN.test(hex)) return null;
    const mapped = new Uint8Array(ACCOUNT_ID_BYTES);
    mapped.set(fromHex(hex));
    try {
        return encodeAddress(mapped, ORBINUM_SS58_PREFIX);
    } catch {
        return null;
    }
}
