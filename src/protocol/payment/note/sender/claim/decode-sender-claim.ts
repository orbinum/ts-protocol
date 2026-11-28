import { BN254_R } from '../../../../../foundation/crypto';
import { bigintTo32Le } from '../../../../../foundation/encoding';
import { isValidSenderPseudonym } from './is-valid-sender-pseudonym';
import type { SenderClaim } from './sender-claim';
import { SENDER_PSEUDONYM_MAX } from './sender-pseudonym-max';
import { SOURCE_PK_LAYOUT } from './source-pk-layout';

/**
 * What `sourcePk` claims, read strictly: anything not canonical (a pseudonym with a
 * stray byte after its zero padding, an owner key out of range) reads as anonymous,
 * never as an error.
 */
export function decodeSenderClaim(sourcePk: bigint | undefined): SenderClaim {
    const anonymous = { kind: 'anonymous' } as const;
    if (typeof sourcePk !== 'bigint' || sourcePk <= 0n || sourcePk >> 256n !== 0n) {
        return anonymous;
    }
    const tag = sourcePk >> SOURCE_PK_LAYOUT.tagShift;
    const body = sourcePk & SOURCE_PK_LAYOUT.bodyMask;
    if (tag === SOURCE_PK_LAYOUT.tagPseudonym) {
        if (body >> BigInt(8 * SENDER_PSEUDONYM_MAX) !== 0n) return anonymous;
        const bytes = bigintTo32Le(body).subarray(0, SENDER_PSEUDONYM_MAX);
        const end = bytes.indexOf(0);
        const used = end === -1 ? bytes : bytes.subarray(0, end);
        if (bytes.subarray(used.length).some((b) => b !== 0)) return anonymous;
        const name = String.fromCharCode(...used);
        return isValidSenderPseudonym(name) ? { kind: 'pseudonym', name } : anonymous;
    }
    if (tag >= SOURCE_PK_LAYOUT.tagAddress) {
        if (body === 0n || body >= BN254_R) return anonymous;
        return {
            kind: 'address',
            ownerPk: body,
            viewingKeySign: tag === SOURCE_PK_LAYOUT.tagAddress ? 0n : 1n,
        };
    }
    return anonymous;
}
