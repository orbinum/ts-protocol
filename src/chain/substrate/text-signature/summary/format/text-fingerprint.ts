import { toHex } from '../../../../../foundation';

/**
 * A 32-byte value's first and last eight bytes around an ellipsis
 * (`0x1c1c1c1c1c1c1c1c…1c1c1c1c1c1c1c1c`), as the signed text shows a shield's commitment.
 */
export function textFingerprint(bytes: Uint8Array): string {
    return `${toHex(bytes.slice(0, 8))}…${toHex(bytes.slice(24, 32)).slice(2)}`;
}
