import type { Bytes32 } from '../bytes';

/** Call index 0, `shield` (signed): deposits a public amount; the LE commitment, the 180-byte memo, the shield proof and its circuit version. */
export type ShieldArgs = {
    assetId: number;
    amount: bigint;
    commitment: Bytes32;
    encryptedMemo: number[];
    proof: number[];
    circuitVersion: number;
};
