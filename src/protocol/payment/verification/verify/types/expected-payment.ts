/** What an order expects to have been paid: a `value` above zero in the asset's smallest unit, and its u32 `assetId` (`0n` native). */
export interface ExpectedPayment {
    value: bigint;
    assetId: bigint;
}
