import { isInPrimeSubgroup } from '../curve';
import { unpackUsableViewingKey } from './unpack-usable-viewing-key';

/**
 * A recipient's viewing key unpacked, or null when it is outside the prime-order
 * subgroup: `unpackUsableViewingKey` plus `[N]·P = O`, which also refuses mixed-order
 * points. Every recipient key enters through this.
 */
export function unpackSubgroupViewingKey(packed: bigint): [bigint, bigint] | null {
    const point = unpackUsableViewingKey(packed);
    if (!point || !isInPrimeSubgroup(point)) return null;
    return point;
}
