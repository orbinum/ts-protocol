import { isHexOfLength } from '../../../foundation/encoding';
import { ENCRYPTED_MEMO_SIZE } from '../../memo/layout';
import type { PaymentProof } from './payment-proof';

/** Whether a proof's fields have the lengths a proof carries. */
export function isWellFormedPaymentProof(p: PaymentProof): boolean {
    return (
        isHexOfLength(p.commitmentHex, 32) &&
        isHexOfLength(p.encryptedMemo, ENCRYPTED_MEMO_SIZE) &&
        isHexOfLength(p.ephemeralSecretKey, 32)
    );
}
