/**
 * Where a commitment sits in the finalized chain: `ShieldedPool.CommitmentToLeafIndex`
 * read with `state_getStorage` at the finalized head, since a payment confirmed at the
 * best block can vanish with it in a reorganisation.
 */
export { COMMITMENT_TO_LEAF_INDEX_PREFIX } from './commitment-to-leaf-index-prefix';
export { commitmentLeafIndexKey } from './commitment-leaf-index-key';
export { decodeLeafIndex } from './decode-leaf-index';
