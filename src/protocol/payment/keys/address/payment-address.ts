/**
 * A privacy address with the points a verifier computes with: the recipient's owner
 * key `ownerPk` (BabyJubJub Ax) and its `ownerPoint`, and the viewing key both as a
 * prime-subgroup point (`viewingKey`) and packed in 32 little-endian bytes, as the
 * address carries it (`viewingPublicKey`).
 */
export interface PaymentAddress {
    ownerPk: bigint;
    ownerPoint: [bigint, bigint];
    viewingKey: [bigint, bigint];
    viewingPublicKey: Uint8Array;
}
