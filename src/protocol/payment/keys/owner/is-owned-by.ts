import { stealthOwnerPk } from './stealth-owner-pk';

/**
 * Whether a note whose memo names `noteOwnerPk` belongs to `ownerPk`: named directly,
 * or through the stealth address derived from this memo's secret.
 */
export function isOwnedBy(
    noteOwnerPk: bigint,
    ownerPk: bigint,
    point: [bigint, bigint],
    sharedSecret: Uint8Array
): boolean {
    if (noteOwnerPk === ownerPk) return true;
    return stealthOwnerPk(sharedSecret, ownerPk, point) === noteOwnerPk;
}
