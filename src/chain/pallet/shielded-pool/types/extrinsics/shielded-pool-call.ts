import type { ClaimFeesArgs, RegisterAssetArgs, UnverifyAssetArgs, VerifyAssetArgs } from './admin';
import type { ShieldArgs, ShieldBatchArgs } from './shield';
import type { PrivateTransferArgs, UnshieldArgs } from './spend';

/** Every `pallet-shielded-pool` call as a discriminated union. */
export type ShieldedPoolCall =
    | { type: 'shield'; args: ShieldArgs }
    | { type: 'shieldBatch'; args: ShieldBatchArgs }
    | { type: 'privateTransfer'; args: PrivateTransferArgs }
    | { type: 'unshield'; args: UnshieldArgs }
    | { type: 'registerAsset'; args: RegisterAssetArgs }
    | { type: 'verifyAsset'; args: VerifyAssetArgs }
    | { type: 'unverifyAsset'; args: UnverifyAssetArgs }
    | { type: 'claimFees'; args: ClaimFeesArgs };
