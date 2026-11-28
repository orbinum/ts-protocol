import { fromHex } from '../../../../foundation/encoding';
import type { PaymentAddress } from '../../keys';
import { openNote, proofSharedSecret } from '../../note';
import { decodePaymentProof } from '../../proof';
import type { ProvenPayment } from './proven-payment';

/** The payment a proof text shows to `address`, or null when it proves nothing. */
export function provePayment(text: string, address: PaymentAddress): ProvenPayment | null {
    const proof = decodePaymentProof(text);
    if (!proof) return null;
    const memo = fromHex(proof.encryptedMemo);
    const sharedSecret = proofSharedSecret(
        memo,
        fromHex(proof.ephemeralSecretKey),
        address.viewingKey
    );
    if (!sharedSecret) return null;
    const note = openNote({
        memo,
        commitment: fromHex(proof.commitmentHex),
        sharedSecret,
        ownerPk: address.ownerPk,
        ownerPoint: address.ownerPoint,
    });
    if (!note) return null;
    return { commitmentHex: proof.commitmentHex, ...note };
}
