/**
 * The fields a payment slip carries, all public on chain: the recipient output's
 * `commitmentHex` (32-byte little-endian, `0x`) and `encryptedMemo` (180 bytes, `0x`),
 * and, informational only, its `leafIndex` and the transfer's `txHash` (a spend
 * re-fetches its proof, and the hash is a reference to show, not needed to rebuild).
 */
export interface PaymentSlipFields {
    commitmentHex: string;
    encryptedMemo: string;
    leafIndex?: number;
    txHash?: string;
}
