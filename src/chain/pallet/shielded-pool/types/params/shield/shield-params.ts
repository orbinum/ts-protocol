/**
 * `shieldedPool.shield`: deposits one note. `commitment` is `0x` 32-byte hex;
 * `encryptedMemo` the 180 memo bytes, required (a note without a valid memo is
 * irrecoverable); `proof` the shield proof that the commitment opens to `amount` of
 * `assetId` (circuit 3), for `circuitVersion`.
 */
export type ShieldParams = {
    assetId: number;
    amount: bigint;
    commitment: string;
    encryptedMemo: Uint8Array;
    proof: Uint8Array;
    circuitVersion: number;
};
