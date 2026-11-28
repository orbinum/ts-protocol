/** Call index 19, `claim_fees` (signed): pays the caller's own pending spend fees out of the pool, publicly. */
export type ClaimFeesArgs = {
    assetId: number;
    amount: bigint;
};
