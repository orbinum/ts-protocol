import { secp256k1 } from '@noble/curves/secp256k1.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { toHex } from '../../../../foundation/encoding';

/** The call account of the secp256k1 `secretKey`: its EVM address, lowercase `0x` hex. */
export function callAccountAddress(secretKey: Uint8Array): string {
    const publicKey = secp256k1.getPublicKey(secretKey, false);
    return toHex(keccak_256(publicKey.slice(1)).slice(12));
}
