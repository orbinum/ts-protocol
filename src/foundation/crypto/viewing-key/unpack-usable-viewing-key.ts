import { mulPointEscalar, unpackPoint } from '@zk-kit/baby-jubjub';

const BJJ_COFACTOR = 8n;

/**
 * A packed viewing key unpacked, or null when it would make the ECDH secret
 * guessable: the identity, or a point of the small subgroup (`[8]·P` is the
 * identity), whose `[ephSk]·P` takes at most 8 values whatever the ephemeral. The
 * all-zero packed value is one of them.
 *
 * A mixed-order point `P + T` still passes: fine for ephemeral keys checked per scan
 * hint, but a RECIPIENT key must go through `unpackSubgroupViewingKey`.
 */
export function unpackUsableViewingKey(packed: bigint): [bigint, bigint] | null {
    const point = unpackPoint(packed);
    if (!point) return null;
    if (point[0] === 0n && point[1] === 1n) return null;
    const cleared = mulPointEscalar(point, BJJ_COFACTOR);
    if (cleared[0] === 0n && cleared[1] === 1n) return null;
    return point;
}
