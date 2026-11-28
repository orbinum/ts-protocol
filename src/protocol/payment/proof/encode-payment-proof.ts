import { fromHex, toHex } from '../../../foundation/encoding';
import { textChecksum } from '../keys';
import { isWellFormedPaymentProof } from './is-well-formed-payment-proof';
import type { PaymentProof } from './payment-proof';
import { PAYMENT_PROOF_SCHEME } from './payment-proof-scheme';

/** The proof as an `orbproof1:` string. Throws a `TypeError` on malformed fields: the payer's own bug. */
export function encodePaymentProof(proof: PaymentProof): string {
    if (!isWellFormedPaymentProof(proof)) {
        throw new TypeError('encodePaymentProof: malformed fields');
    }
    const fields = [proof.commitmentHex, proof.encryptedMemo, proof.ephemeralSecretKey];
    const body = `${PAYMENT_PROOF_SCHEME}${fields.map((hex) => toHex(fromHex(hex))).join(':')}`;
    return `${body}:${textChecksum(body)}`;
}
