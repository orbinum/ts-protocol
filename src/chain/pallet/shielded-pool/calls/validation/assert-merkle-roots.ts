import { TRANSFER_INPUTS } from '../../constants';
import { assertRoot } from './primitives';

/** `private_transfer`'s `merkle_roots: [Hash; 2]`: one canonical root per input note. */
export function assertMerkleRoots(roots: readonly string[], where: string): void {
    if (!Array.isArray(roots) || roots.length !== TRANSFER_INPUTS) {
        throw new Error(`${where}: expected exactly two merkle roots, one per input`);
    }
    roots.forEach((root, i) => assertRoot(root, `${where}[${i}]`));
}
