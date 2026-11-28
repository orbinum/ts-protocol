/** A memo's 120-byte plaintext, parsed: the note's value, owner key, blinding, asset, declared sender (`sourcePk`) and circuit version. */
export interface MemoPlaintext {
    value: bigint;
    ownerPk: bigint;
    blinding: bigint;
    assetId: bigint;
    sourcePk: bigint;
    circuitVersion: number;
}
