import { poseidon4 } from 'poseidon-lite/poseidon4';

/** A note's commitment, as note.circom computes it: `Poseidon4(value, assetId, ownerPk, blinding)`. */
export function noteCommitment(
    value: bigint,
    assetId: bigint,
    ownerPk: bigint,
    blinding: bigint
): bigint {
    return poseidon4([value, assetId, ownerPk, blinding]);
}
