import type { ShieldBatchItem } from './shield-batch-item';

/** `shieldedPool.shieldBatch`: up to 20 notes in one extrinsic. */
export type ShieldBatchParams = {
    items: ShieldBatchItem[];
};
