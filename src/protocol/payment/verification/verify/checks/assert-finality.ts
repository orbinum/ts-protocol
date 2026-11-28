import type { Finality, NoteTreeLookup } from '../types';

/** The finality asked for, or a thrown `TypeError` when `tree` cannot provide it: a wiring bug. */
export function assertFinality(tree: NoteTreeLookup, finality: unknown): Finality {
    if (finality !== 'finalized' && finality !== 'best') {
        throw new TypeError("payment verification: finality must be 'finalized' or 'best'");
    }
    if (finality === 'finalized' && typeof tree?.getFinalizedLeafIndex !== 'function') {
        throw new TypeError(
            "payment verification: tree cannot read the finalized chain — pass client.privacy, or finality: 'best'"
        );
    }
    return finality;
}
