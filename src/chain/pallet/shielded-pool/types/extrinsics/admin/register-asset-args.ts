/**
 * Call index 9, `register_asset` (root): a name of at most 64 bytes, a ticker of at
 * most 16, the decimals, and the 20-byte EVM contract of an ERC-20 asset (null for the
 * native asset).
 */
export type RegisterAssetArgs = {
    name: string;
    symbol: string;
    decimals: number;
    contractAddress: number[] | null;
};
