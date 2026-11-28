import { BN254_R } from '../../../../foundation/crypto';
import { computeOwnerPkPoint } from './compute-owner-pk-point';

let lastOwner: { ax: bigint; point: [bigint, bigint] | null } | undefined;

/**
 * The prime-subgroup point with x coordinate `ax`, or null: zero (the identity, whose
 * stealth key would be public), off the curve, not a field element, or only
 * small-order points no spending key reaches. A verifier asks for the same key on
 * every request and the subgroup check is costly, so the last answer is kept.
 */
export function ownerPkPoint(ax: bigint): [bigint, bigint] | null {
    if (typeof ax !== 'bigint' || ax <= 0n || ax >= BN254_R) return null;
    if (lastOwner?.ax !== ax) lastOwner = { ax, point: computeOwnerPkPoint(ax) };
    const { point } = lastOwner;
    return point && [point[0], point[1]];
}
