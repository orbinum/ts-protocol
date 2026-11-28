import { BN254_R } from '../../../../../foundation/crypto';
import { bytesToBigintLE } from '../../../../../foundation/encoding';
import { SOURCE_PK_LAYOUT } from './source-pk-layout';

/**
 * The `sourcePk` naming the sender by its address, and the value the memo's blinding
 * field carries: the viewing key's y coordinate.
 */
export function encodeSenderAddress(
    ownerPk: bigint,
    viewingPublicKey: Uint8Array
): { sourcePk: bigint; viewingKeyY: bigint } {
    if (ownerPk <= 0n || ownerPk >= BN254_R) {
        throw new Error('encodeSenderAddress: ownerPk is not a field element');
    }
    if (viewingPublicKey.length !== 32) {
        throw new Error('encodeSenderAddress: viewing key must be 32 bytes');
    }
    const packed = bytesToBigintLE(viewingPublicKey);
    const sign = packed >> 255n;
    return {
        sourcePk: ((SOURCE_PK_LAYOUT.tagAddress | sign) << SOURCE_PK_LAYOUT.tagShift) | ownerPk,
        viewingKeyY: packed & SOURCE_PK_LAYOUT.yMask,
    };
}
