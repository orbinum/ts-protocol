import { isValidLeafIndex } from '../../../../protocol';
import { plain } from '../../shared';

/** A decoded leaf index as a number, or null when it is not a valid one. */
export function leafIndexOf(value: unknown): number | null {
    const raw = plain(value);
    const n = typeof raw === 'bigint' ? Number(raw) : typeof raw === 'string' ? Number(raw) : raw;
    return typeof n === 'number' && isValidLeafIndex(n) ? n : null;
}
