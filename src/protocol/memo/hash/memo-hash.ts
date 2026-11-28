import { blake2b } from '@noble/hashes/blake2.js';
import { Bytes, Vector } from '@polkadot-api/substrate-bindings';
import { BN254_R } from '../../../foundation/crypto';
import { bytesToBigintLE } from '../../../foundation/encoding';

const memoList = Vector(Bytes());

/**
 * `memo_hash`, the public input binding a spend's memos to its proof, as a field
 * element: `blake2_256(SCALE(memos))` read little-endian, mod BN254 `r`, byte for byte
 * what the chain recomputes. Without it a watcher could swap a pending spend's memos
 * and leave its notes unrecoverable. A transfer passes its two output memos in order;
 * an unshield, its change memo (one empty memo for a total unshield).
 */
export function memoHash(memos: readonly (Uint8Array | readonly number[])[]): bigint {
    const encoded = memoList.enc(
        memos.map((m) => (m instanceof Uint8Array ? m : Uint8Array.from(m)))
    );
    return bytesToBigintLE(blake2b(encoded, { dkLen: 32 })) % BN254_R;
}
