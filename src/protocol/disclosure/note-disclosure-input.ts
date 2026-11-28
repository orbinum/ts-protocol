/**
 * The preimage a disclosure key carries: the `commitment`
 * (`Poseidon4(value, assetId, ownerPk, blinding)`), the `value` in the smallest unit,
 * the `assetId`, the owner's BabyJubJub Ax `ownerPk` and the `blinding`. Its own
 * shape rather than a note's, so a disclosure is built without holding a spending key.
 */
export interface NoteDisclosureInput {
    commitment: bigint;
    value: bigint;
    assetId: bigint;
    ownerPk: bigint;
    blinding: bigint;
}
