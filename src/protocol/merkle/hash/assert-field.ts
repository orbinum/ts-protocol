import { BN254_R } from '../../../foundation/crypto';

/**
 * Throws a `RangeError` unless `value` is a canonical BN254 field element: a value
 * past `r` would be reduced inside Poseidon and silently name another leaf or root.
 */
export function assertField(value: bigint, what: string): void {
    if (typeof value !== 'bigint' || value < 0n || value >= BN254_R) {
        throw new RangeError(`${what} is not a canonical field element`);
    }
}
