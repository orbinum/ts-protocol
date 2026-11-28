/**
 * The argument shapes the pallet's extrinsics accept, as the client takes them: they
 * describe a CALL, not a note, so a runtime upgrade changes these while what a note is
 * stays put.
 */
export type { ClaimFeesParams } from './claim-fees-params';
export type { ShieldBatchItem, ShieldBatchParams, ShieldParams } from './shield';
export type {
    BoundSpendParams,
    PrivateTransferInput,
    PrivateTransferOutput,
    PrivateTransferParams,
    UnshieldParams,
} from './spend';
