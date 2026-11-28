import type { BoundAction } from '../../../../../../protocol';
import type { UnshieldParams } from './unshield-params';

/**
 * `ShieldedPool.bound_spend`: an unshield whose recipient is the action's executor and
 * whose proof's `memo_hash` is `boundSpendDigest(genesis, action, changeEncryptedMemo)`;
 * `action` is what the proof commits to.
 */
export type BoundSpendParams = Omit<UnshieldParams, 'recipientAddress'> & {
    action: BoundAction;
};
