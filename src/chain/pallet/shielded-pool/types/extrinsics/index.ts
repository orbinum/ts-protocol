/**
 * The pallet's extrinsics in SCALE wire form: fixed byte arrays as `number[]`,
 * balances `bigint`, accounts SS58 or `0x` AccountId hex, block numbers `number`.
 */
export type { ClaimFeesArgs, RegisterAssetArgs, UnverifyAssetArgs, VerifyAssetArgs } from './admin';
export type { Bytes180, Bytes32 } from './bytes';
export type { ShieldArgs, ShieldBatchArgs, ShieldOperation } from './shield';
export type { ShieldedPoolCall } from './shielded-pool-call';
export type {
    PrivateTransferArgs,
    RawTransferInput,
    RawTransferOutput,
    UnshieldArgs,
} from './spend';
