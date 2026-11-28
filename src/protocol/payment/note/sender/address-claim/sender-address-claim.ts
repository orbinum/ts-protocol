import { unpackSubgroupViewingKey } from '../../../../../foundation/crypto';
import { bigintTo32Le, bytesToBigintLE } from '../../../../../foundation/encoding';
import { secretMulPoint } from '../../../../../foundation/crypto/curve';
import { bytesToBjjScalar } from '../../../../memo/scalar';
import { ownerPkPoint } from '../../../keys/owner';
import type { MemoPlaintext } from '../../memo';
import { claimedViewingKey, decodeSenderClaim } from '../claim';
import { deriveSenderAddressBlinding } from './derive-sender-address-blinding';

/**
 * The blinding an address claim implies and the address it names, or null when the
 * memo names no usable address. Proven only by the caller's commitment check. The
 * multiplications use the recipient's viewing secret key, so they run constant-time.
 */
export function senderAddressClaim(
    plaintext: Pick<MemoPlaintext, 'sourcePk' | 'blinding'>,
    sharedSecret: Uint8Array,
    viewingSecretKey: Uint8Array
): { blinding: bigint; ownerPk: bigint; viewingPublicKey: Uint8Array } | null {
    const claim = decodeSenderClaim(plaintext.sourcePk);
    if (claim.kind !== 'address') return null;
    const viewingPublicKey = claimedViewingKey(claim.viewingKeySign, plaintext.blinding);
    const senderPoint = unpackSubgroupViewingKey(bytesToBigintLE(viewingPublicKey));
    const ownerPoint = ownerPkPoint(claim.ownerPk);
    if (!senderPoint || !ownerPoint) return null;
    const scalar = bytesToBjjScalar(viewingSecretKey);
    const auth = {
        viewing: bigintTo32Le(secretMulPoint(senderPoint, scalar)[0]),
        owner: bigintTo32Le(secretMulPoint(ownerPoint, scalar)[0]),
    };
    return {
        blinding: deriveSenderAddressBlinding(sharedSecret, auth, claim.ownerPk, viewingPublicKey),
        ownerPk: claim.ownerPk,
        viewingPublicKey,
    };
}
