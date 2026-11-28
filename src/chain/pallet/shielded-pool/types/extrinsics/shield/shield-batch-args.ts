import type { ShieldOperation } from './shield-operation';

/** Call index 12, `shield_batch` (signed): up to 20 shields in one extrinsic. */
export type ShieldBatchArgs = {
    operations: ShieldOperation[];
};
