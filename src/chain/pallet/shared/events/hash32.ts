import { isHexOfLength } from '../../../../foundation';
import { plain } from './plain';

/** A 32-byte hash (a commitment) as lowercase `0x` hex, or null. */
export function hash32(value: unknown): string | null {
    const raw = plain(value);
    if (typeof raw !== 'string' || !raw.startsWith('0x')) return null;
    const hex = raw.toLowerCase();
    return isHexOfLength(hex, 32) ? hex : null;
}
