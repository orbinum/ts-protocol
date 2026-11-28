/**
 * A commitment the indexer's scan feed serves for trial decryption: its
 * `commitmentHex` (32 bytes, `0x`), `leafIndex` in the tree, and `encryptedMemo`
 * (`0x` hex), null when none was published.
 */
export type ScanCommitment = {
    commitmentHex: string;
    leafIndex: number;
    encryptedMemo: string | null;
};
