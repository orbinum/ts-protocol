import type { Bytes32 } from '../bytes';

/** One shield of a `shield_batch`: the LE commitment, the 180-byte memo, the shield proof and its circuit version. */
export type ShieldOperation = {
    assetId: number;
    amount: bigint;
    commitment: Bytes32;
    encryptedMemo: number[];
    proof: number[];
    circuitVersion: number;
};
