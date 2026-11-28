/**
 * Merkle paths a wallet builds itself from data that cannot reveal which note it is
 * about to spend: levels 0..5 from the 64 leaves of the note's block, kept while
 * scanning, and levels 6..19 from the tree's level-6 subtree roots every wallet
 * downloads alike. Hashes and empty subtrees are the pallet's: circom Poseidon(2),
 * `zero[0] = 0`, `zero[l] = H(zero[l-1], zero[l-1])`.
 */
export { BLOCKS_PER_TREE, LEAVES_PER_BLOCK, MERKLE_DEPTH, SUBTREE_LEVEL } from './geometry';
export { hashPair, zeroHash } from './hash';
export {
    blockPath,
    buildLocalPath,
    LocalPathMismatchError,
    SubtreeRootTree,
    verifyPath,
} from './path';
