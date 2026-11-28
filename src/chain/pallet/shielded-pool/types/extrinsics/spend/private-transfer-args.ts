import type { Bytes32 } from '../bytes';
import type { RawTransferInput } from './raw-transfer-input';
import type { RawTransferOutput } from './raw-transfer-output';

/**
 * Call index 1, `private_transfer` (unsigned only): moves value between notes without
 * revealing sender, recipient or amount. The Groth16 proof is at most 512 bytes; the
 * merkle roots are each input's, in order; the fee is embedded in the proof
 * (`input_sum == output_sum + fee`) and credited to the block author's validator.
 */
export type PrivateTransferArgs = {
    proof: number[];
    merkleRoots: [Bytes32, Bytes32];
    nullifiers: RawTransferInput[];
    outputs: RawTransferOutput[];
    encryptedMemos: number[][];
    assetId: number;
    fee: bigint;
    circuitVersion: number;
};
