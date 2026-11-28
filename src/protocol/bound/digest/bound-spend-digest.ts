import { blake2b } from '@noble/hashes/blake2.js';
import { Bytes, Vector } from '@polkadot-api/substrate-bindings';
import { BN254_R } from '../../../foundation/crypto';
import { bytesToBigintLE, fromHex } from '../../../foundation/encoding';
import { encodeBoundAction } from '../action';
import type { BoundAction } from '../action';
import { BOUND_SPEND_DOMAIN } from './bound-spend-domain';

const memoList = Vector(Bytes());

/**
 * A bound spend's `memo_hash`, ready to be a circuit input:
 * `blake2_256(domain ‖ genesis_hash ‖ blake2_256(SCALE(action)) ‖ memo_digest([changeMemo]))`
 * read little-endian, mod BN254 `r`, as the chain recomputes it. It binds the proof to
 * this action, so a copier can neither swap the action nor replay the proof as a plain
 * unshield. `changeMemo` is the change note's memo as submitted (empty for none).
 */
export function boundSpendDigest(
    genesisHash: string | Uint8Array,
    action: BoundAction,
    changeMemo: Uint8Array | readonly number[]
): bigint {
    const genesis = typeof genesisHash === 'string' ? fromHex(genesisHash) : genesisHash;
    if (genesis.length !== 32) throw new Error('boundSpendDigest: genesis hash must be 32 bytes');
    const memo = changeMemo instanceof Uint8Array ? changeMemo : Uint8Array.from(changeMemo);
    const domain = new TextEncoder().encode(BOUND_SPEND_DOMAIN);
    const preimage = new Uint8Array(domain.length + 96);
    preimage.set(domain, 0);
    preimage.set(genesis, domain.length);
    preimage.set(blake2b(encodeBoundAction(action), { dkLen: 32 }), domain.length + 32);
    preimage.set(blake2b(memoList.enc([memo]), { dkLen: 32 }), domain.length + 64);
    return bytesToBigintLE(blake2b(preimage, { dkLen: 32 })) % BN254_R;
}
